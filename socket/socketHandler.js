const { Server } = require('socket.io');
const User = require('../models/user');
const Conversation = require('../models/Conversation');
const Message = require('../models/message');
const validator = require('validator');
const xss = require('xss');

// Store active users and their socket connections
const activeUsers = new Map();
const userSockets = new Map();

function initializeSocket(server) {
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    // Socket authentication middleware
    io.use(async (socket, next) => {
        try {
            // Accept userId from handshake auth
            const userId = socket.handshake.auth.userId;
            
            console.log('Socket.IO auth attempt - userId:', userId);
            console.log('Socket.IO auth data:', socket.handshake.auth);
            
            if (!userId) {
                console.error('❌ Socket.IO auth failed: No userId provided');
                return next(new Error('User ID required. Please refresh the page.'));
            }

            // Verify user exists in database
            const user = await User.findById(userId).select('username profilePic email');
            if (!user) {
                console.error('❌ Socket.IO auth failed: User not found in DB:', userId);
                return next(new Error('User not found in database'));
            }

            socket.userId = userId;
            socket.user = user;
            console.log('✅ Socket.IO authenticated user:', user.username, '(ID:', userId, ')');
            next();
        } catch (error) {
            console.error('❌ Socket authentication error:', error);
            next(new Error('Authentication failed: ' + error.message));
        }
    });

    io.on('connection', (socket) => {
        console.log(`User ${socket.user.username} connected with socket ${socket.id}`);

        // Store user connection
        activeUsers.set(socket.userId, {
            socketId: socket.id,
            user: socket.user,
            lastSeen: new Date()
        });
        userSockets.set(socket.id, socket.userId);

        // Join user to their personal room
        socket.join(`user_${socket.userId}`);

        // Broadcast user online status to their contacts
        broadcastUserStatus(socket.userId, true);

        // Handle joining conversation rooms
        socket.on('join_conversation', async (conversationId) => {
            try {
                // Verify user is part of the conversation
                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    participants: socket.userId
                });

                if (conversation) {
                    socket.join(`conversation_${conversationId}`);
                    console.log(`User ${socket.user.username} joined conversation ${conversationId}`);
                }
            } catch (error) {
                console.error('Error joining conversation:', error);
            }
        });

        // Handle leaving conversation rooms
        socket.on('leave_conversation', (conversationId) => {
            socket.leave(`conversation_${conversationId}`);
            console.log(`User ${socket.user.username} left conversation ${conversationId}`);
        });

        // Handle sending messages
        socket.on('send_message', async (data) => {
            try {
                const { conversationId, content, ciphertext, iv, isEphemeral = false } = data;

                // Input validation
                if (!conversationId || !validator.isMongoId(conversationId)) {
                    socket.emit('error', { message: 'Invalid conversation ID' });
                    return;
                }

                if (!content && !ciphertext) {
                    socket.emit('error', { message: 'Message content is required' });
                    return;
                }

                // Sanitize content if provided
                let sanitizedContent = content;
                if (content) {
                    sanitizedContent = xss(content, {
                        whiteList: {},
                        stripIgnoreTag: true,
                        stripIgnoreTagBody: ['script']
                    }).trim();

                    if (sanitizedContent.length === 0) {
                        socket.emit('error', { message: 'Message content cannot be empty' });
                        return;
                    }

                    if (sanitizedContent.length > 2000) {
                        socket.emit('error', { message: 'Message too long' });
                        return;
                    }
                }

                // Verify user is part of the conversation
                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    participants: socket.userId
                });

                if (!conversation) {
                    socket.emit('error', { message: 'Access denied to this conversation' });
                    return;
                }

                // Create and save message
                const message = new Message({
                    conversationId,
                    sender: socket.userId,
                    content: sanitizedContent || '[Encrypted Message]',
                    ciphertext,
                    iv,
                    isEphemeral
                });

                await message.save();

                // Update conversation's last message
                conversation.lastMessage = sanitizedContent || '[Encrypted Message]';
                conversation.updatedAt = new Date();
                await conversation.save();

                // Populate sender for response
                await message.populate('sender', 'username profilePic');

                // Format message for broadcast
                const formattedMessage = {
                    id: message._id,
                    sender: {
                        id: message.sender._id,
                        name: message.sender.username,
                        avatar: message.sender.profilePic
                    },
                    text: message.content,
                    ts: message.createdAt.getTime(),
                    e2e: !!message.ciphertext,
                    ciphertext: message.ciphertext,
                    iv: message.iv,
                    ephemeral: message.isEphemeral,
                    conversationId
                };

                // Broadcast to all users in the conversation
                io.to(`conversation_${conversationId}`).emit('new_message', formattedMessage);

                // Send push notification to offline users (in a real app)
                notifyOfflineUsers(conversation, message);

                // Schedule ephemeral message deletion
                if (isEphemeral) {
                    setTimeout(async () => {
                        try {
                            await Message.findByIdAndDelete(message._id);
                            io.to(`conversation_${conversationId}`).emit('message_deleted', {
                                messageId: message._id,
                                conversationId
                            });
                        } catch (err) {
                            console.error('Failed to delete ephemeral message:', err);
                        }
                    }, 30 * 60 * 1000); // 30 minutes
                }

            } catch (error) {
                console.error('Error sending message:', error);
                socket.emit('error', { message: 'Failed to send message' });
            }
        });

        // Handle typing indicators
        socket.on('typing_start', (data) => {
            const { conversationId } = data;
            socket.to(`conversation_${conversationId}`).emit('user_typing', {
                userId: socket.userId,
                username: socket.user.username,
                conversationId
            });
        });

        socket.on('typing_stop', (data) => {
            const { conversationId } = data;
            socket.to(`conversation_${conversationId}`).emit('user_stopped_typing', {
                userId: socket.userId,
                conversationId
            });
        });

        // Handle message read receipts
        socket.on('mark_messages_read', async (data) => {
            try {
                const { conversationId, messageIds } = data;
                
                // In a real app, you'd update read receipts in the database
                socket.to(`conversation_${conversationId}`).emit('messages_read', {
                    userId: socket.userId,
                    messageIds,
                    conversationId
                });
            } catch (error) {
                console.error('Error marking messages as read:', error);
            }
        });

        // Handle user disconnection
        socket.on('disconnect', () => {
            console.log(`User ${socket.user.username} disconnected`);
            
            // Remove user from active users
            activeUsers.delete(socket.userId);
            userSockets.delete(socket.id);

            // Broadcast user offline status
            broadcastUserStatus(socket.userId, false);
        });

        // Handle errors
        socket.on('error', (error) => {
            console.error('Socket error:', error);
        });
    });

    // Broadcast user online/offline status to their contacts
    async function broadcastUserStatus(userId, isOnline) {
        try {
            // Find all conversations the user is part of
            const conversations = await Conversation.find({
                participants: userId
            }).populate('participants', '_id');

            // Get all unique contact user IDs
            const contactIds = new Set();
            conversations.forEach(conv => {
                conv.participants.forEach(participant => {
                    if (participant._id.toString() !== userId) {
                        contactIds.add(participant._id.toString());
                    }
                });
            });

            // Broadcast status to each contact
            contactIds.forEach(contactId => {
                io.to(`user_${contactId}`).emit('user_status_changed', {
                    userId,
                    isOnline,
                    lastSeen: isOnline ? null : new Date()
                });
            });
        } catch (error) {
            console.error('Error broadcasting user status:', error);
        }
    }

    // Notify offline users (placeholder for push notifications)
    async function notifyOfflineUsers(conversation, message) {
        try {
            const offlineParticipants = conversation.participants.filter(participantId => 
                !activeUsers.has(participantId.toString()) && 
                participantId.toString() !== message.sender.toString()
            );

            // In a real app, you'd send push notifications here
            console.log(`Would send push notification to ${offlineParticipants.length} offline users`);
        } catch (error) {
            console.error('Error notifying offline users:', error);
        }
    }

    return io;
}

module.exports = { initializeSocket, activeUsers };
