const express = require('express');
const router = express.Router();
const User = require('../models/user');
const Conversation = require('../models/Conversation');
const Message = require('../models/message');
const { isAuthenticated } = require('../middleware/auth');
const {
    chatRateLimit,
    messageRateLimit,
    sanitizeMessage,
    validateConversationAccess,
    validateMessageData,
    preventSpam,
    filterContent,
    setChatSecurityHeaders
} = require('../middleware/chatSecurity');
const mongoose = require('mongoose');

// Apply security headers to all chat routes
router.use(setChatSecurityHeaders);

// Apply rate limiting to all chat routes
router.use(chatRateLimit);

// Get all conversations for the current user
router.get('/conversations', isAuthenticated, async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: req.user._id
        })
        .populate('participants', 'username profilePic')
        .sort({ updatedAt: -1 })
        .lean();

        // Format conversations for frontend
        const formattedConversations = conversations.map(conv => {
            const otherParticipants = conv.participants.filter(p => p._id.toString() !== req.user._id.toString());
            
            return {
                id: conv._id,
                isGroup: conv.isGroup,
                name: conv.isGroup ? conv.groupName : otherParticipants[0]?.username || 'Unknown User',
                participants: conv.participants,
                lastMessage: conv.lastMessage,
                updatedAt: conv.updatedAt,
                avatar: conv.isGroup ? null : otherParticipants[0]?.profilePic
            };
        });

        res.json({ success: true, conversations: formattedConversations });
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch conversations' });
    }
});

// Get suggested buddies (users to start conversations with)
router.get('/suggested-buddies', isAuthenticated, async (req, res) => {
    try {
        console.log('Fetching suggested buddies for user:', req.user._id);
        
        // Get users that current user doesn't have conversations with
        const existingConversations = await Conversation.find({
            participants: req.user._id,
            isGroup: false
        }).populate('participants', '_id');

        const existingUserIds = new Set();
        existingConversations.forEach(conv => {
            conv.participants.forEach(p => {
                if (p._id.toString() !== req.user._id.toString()) {
                    existingUserIds.add(p._id.toString());
                }
            });
        });

        console.log('Excluding existing conversation partners:', existingUserIds.size);

        // Find suggested users (exclude current user and existing conversation partners)
        const suggestedUsers = await User.find({
            _id: { 
                $ne: req.user._id,
                $nin: Array.from(existingUserIds)
            }
        })
        .select('username profilePic age location travelPreferences')
        .limit(10)
        .lean();
        
        console.log('Found', suggestedUsers.length, 'suggested users');

        // Format for frontend
        const formattedBuddies = suggestedUsers.map(user => ({
            id: user._id,
            name: user.username, // Use username instead of username field
            handle: `@${user.username.toLowerCase().replace(/\s+/g, '')}`,
            avatar: user.profilePic || 'https://images.unsplash.com/photo-1621619856624-42fd193a0661?w=1080&q=80',
            mutualTrips: Math.floor(Math.random() * 5) + 1, // Mock data for now
            online: Math.random() > 0.5, // Mock online status
            lastMsg: 'Start a conversation...',
            age: user.age,
            location: user.location
        }));

        res.json({ success: true, buddies: formattedBuddies });
    } catch (error) {
        console.error('Error fetching suggested buddies:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch suggested buddies' });
    }
});

// Start a new conversation or get existing one
router.post('/conversations', isAuthenticated, async (req, res) => {
    try {
        const { participantId, isGroup, groupName, participantIds } = req.body;
        console.log('Creating conversation - User:', req.user._id, 'Participant:', participantId, 'IsGroup:', isGroup);

        let conversation;

        if (isGroup) {
            // Create group conversation
            if (!participantIds || participantIds.length < 2) {
                return res.status(400).json({ success: false, message: 'Group must have at least 2 participants' });
            }

            const allParticipants = [req.user._id, ...participantIds];
            
            conversation = new Conversation({
                participants: allParticipants,
                isGroup: true,
                groupName: groupName || 'New Group'
            });
        } else {
            // Create or find existing DM conversation
            if (!participantId) {
                console.error('No participant ID provided');
                return res.status(400).json({ success: false, message: 'Participant ID is required' });
            }

            // Validate participant exists
            const participant = await User.findById(participantId);
            if (!participant) {
                console.error('Participant not found:', participantId);
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            // Check if conversation already exists
            conversation = await Conversation.findOne({
                participants: { $all: [req.user._id, participantId] },
                isGroup: false
            });

            if (conversation) {
                console.log('Existing conversation found:', conversation._id);
            } else {
                console.log('Creating new conversation');
                conversation = new Conversation({
                    participants: [req.user._id, participantId],
                    isGroup: false
                });
            }
        }

        if (conversation.isNew) {
            await conversation.save();
            console.log('New conversation saved:', conversation._id);
        }

        // Populate participants for response
        await conversation.populate('participants', 'username profilePic');

        console.log('Conversation ready:', conversation._id);
        res.json({ success: true, conversation });
    } catch (error) {
        console.error('Error creating/finding conversation:', error);
        res.status(500).json({ success: false, message: 'Failed to create conversation: ' + error.message });
    }
});

// Get messages for a specific conversation
router.get('/conversations/:conversationId/messages', isAuthenticated, validateConversationAccess, async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { page = 1, limit = 50 } = req.query;

        // Verify user is part of the conversation
        const conversation = await Conversation.findOne({
            _id: conversationId,
            participants: req.user._id
        });

        if (!conversation) {
            return res.status(403).json({ success: false, message: 'Access denied to this conversation' });
        }

        // Get messages with pagination
        const messages = await Message.find({ conversationId })
            .populate('sender', 'username profilePic')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .lean();

        // Format messages for frontend
        const formattedMessages = messages.reverse().map(msg => ({
            id: msg._id,
            sender: msg.sender._id.toString() === req.user._id.toString() ? 'me' : {
                id: msg.sender._id,
                name: msg.sender.username,
                avatar: msg.sender.profilePic
            },
            text: msg.content,
            ts: msg.createdAt.getTime(),
            e2e: !!msg.ciphertext, // Message is encrypted if ciphertext exists
            ciphertext: msg.ciphertext,
            iv: msg.iv,
            ephemeral: msg.isEphemeral
        }));

        res.json({ success: true, messages: formattedMessages });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch messages' });
    }
});

// Send a message
router.post('/conversations/:conversationId/messages', 
    isAuthenticated, 
    messageRateLimit, 
    validateConversationAccess, 
    validateMessageData, 
    sanitizeMessage, 
    preventSpam, 
    filterContent, 
    async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { content, ciphertext, iv, isEphemeral = false } = req.body;
        console.log('Sending message - User:', req.user._id, 'Conversation:', conversationId, 'Content length:', content?.length);

        if (!content && !ciphertext) {
            console.error('No content or ciphertext provided');
            return res.status(400).json({ success: false, message: 'Message content is required' });
        }

        // Verify user is part of the conversation
        const conversation = await Conversation.findOne({
            _id: conversationId,
            participants: req.user._id
        });

        if (!conversation) {
            console.error('User not part of conversation or conversation not found');
            return res.status(403).json({ success: false, message: 'Access denied to this conversation' });
        }

        // Create message
        const message = new Message({
            conversationId,
            sender: req.user._id,
            content: content || '[Encrypted Message]',
            ciphertext,
            iv,
            isEphemeral
        });

        await message.save();
        console.log('Message saved:', message._id);

        // Update conversation's last message
        conversation.lastMessage = content || '[Encrypted Message]';
        conversation.updatedAt = new Date();
        await conversation.save();
        console.log('Conversation updated with last message');

        // Populate sender for response
        await message.populate('sender', 'username profilePic');

        // Format message for frontend
        const formattedMessage = {
            id: message._id,
            sender: 'me',
            text: message.content,
            ts: message.createdAt.getTime(),
            e2e: !!message.ciphertext,
            ciphertext: message.ciphertext,
            iv: message.iv,
            ephemeral: message.isEphemeral
        };

        // If ephemeral, schedule deletion (in a real app, use a job queue)
        if (isEphemeral) {
            setTimeout(async () => {
                try {
                    await Message.findByIdAndDelete(message._id);
                } catch (err) {
                    console.error('Failed to delete ephemeral message:', err);
                }
            }, 30 * 60 * 1000); // 30 minutes
        }

        res.json({ success: true, message: formattedMessage });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ success: false, message: 'Failed to send message' });
    }
});

// Delete a message (only sender can delete)
router.delete('/messages/:messageId', isAuthenticated, messageRateLimit, async (req, res) => {
    try {
        const { messageId } = req.params;

        const message = await Message.findOne({
            _id: messageId,
            sender: req.user._id
        });

        if (!message) {
            return res.status(404).json({ success: false, message: 'Message not found or access denied' });
        }

        await Message.findByIdAndDelete(messageId);

        res.json({ success: true, message: 'Message deleted successfully' });
    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({ success: false, message: 'Failed to delete message' });
    }
});

// Search conversations and users
router.get('/search', isAuthenticated, async (req, res) => {
    try {
        const { q } = req.query;
        
        if (!q || q.trim().length < 2) {
            return res.json({ success: true, results: [] });
        }

        const searchRegex = new RegExp(q.trim(), 'i');

        // Search users
        const users = await User.find({
            _id: { $ne: req.user._id },
            $or: [
                { username: searchRegex },
                { email: searchRegex }
            ]
        })
        .select('username profilePic')
        .limit(10)
        .lean();

        // Search conversations
        const conversations = await Conversation.find({
            participants: req.user._id,
            $or: [
                { groupName: searchRegex },
                { lastMessage: searchRegex }
            ]
        })
        .populate('participants', 'username profilePic')
        .limit(10)
        .lean();

        const results = {
            users: users.map(user => ({
                id: user._id,
                name: user.username,
                avatar: user.profilePic,
                type: 'user'
            })),
            conversations: conversations.map(conv => ({
                id: conv._id,
                name: conv.isGroup ? conv.groupName : conv.participants.find(p => p._id.toString() !== req.user._id.toString())?.username,
                avatar: conv.isGroup ? null : conv.participants.find(p => p._id.toString() !== req.user._id.toString())?.profilePic,
                type: 'conversation',
                isGroup: conv.isGroup
            }))
        };

        res.json({ success: true, results });
    } catch (error) {
        console.error('Error searching:', error);
        res.status(500).json({ success: false, message: 'Search failed' });
    }
});

module.exports = router;
