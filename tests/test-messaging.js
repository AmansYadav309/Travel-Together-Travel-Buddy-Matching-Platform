/**
 * Test script to verify messaging system functionality
 * Run with: node test-messaging.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');
const Conversation = require('./models/Conversation');
const Message = require('./models/message');

async function testMessagingSystem() {
    try {
        // Connect to database
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error('❌ Error: MONGO_URI not found in .env file');
            console.log('Please make sure your .env file contains: MONGO_URI=mongodb://...');
            process.exit(1);
        }
        
        await mongoose.connect(mongoUri);
        console.log('✓ Connected to MongoDB');

        // Test 1: Check if users exist
        console.log('\n--- Test 1: Checking Users ---');
        const users = await User.find().limit(5).select('username email _id');
        console.log(`Found ${users.length} users in database:`);
        users.forEach(user => {
            console.log(`  - ${user.username} (ID: ${user._id})`);
        });

        if (users.length < 2) {
            console.log('⚠ Warning: Need at least 2 users to test messaging. Create more users first.');
            process.exit(0);
        }

        // Test 2: Create a test conversation
        console.log('\n--- Test 2: Creating Test Conversation ---');
        const user1 = users[0];
        const user2 = users[1];
        
        let conversation = await Conversation.findOne({
            participants: { $all: [user1._id, user2._id] },
            isGroup: false
        });

        if (!conversation) {
            conversation = new Conversation({
                participants: [user1._id, user2._id],
                isGroup: false
            });
            await conversation.save();
            console.log(`✓ Created new conversation: ${conversation._id}`);
        } else {
            console.log(`✓ Found existing conversation: ${conversation._id}`);
        }

        // Test 3: Send a test message
        console.log('\n--- Test 3: Sending Test Message ---');
        const testMessage = new Message({
            conversationId: conversation._id,
            sender: user1._id,
            content: 'Test message - messaging system verification',
            isEphemeral: false
        });

        await testMessage.save();
        console.log(`✓ Message sent successfully!`);
        console.log(`  Message ID: ${testMessage._id}`);
        console.log(`  Content: "${testMessage.content}"`);
        console.log(`  Timestamp: ${testMessage.createdAt}`);

        // Test 4: Retrieve messages
        console.log('\n--- Test 4: Retrieving Messages ---');
        const messages = await Message.find({ conversationId: conversation._id })
            .populate('sender', 'username')
            .sort({ createdAt: -1 })
            .limit(5);

        console.log(`✓ Found ${messages.length} messages in conversation:`);
        messages.forEach(msg => {
            console.log(`  - [${msg.createdAt.toLocaleString()}] ${msg.sender.username}: ${msg.content}`);
        });

        // Test 5: Check conversation update
        console.log('\n--- Test 5: Checking Conversation Update ---');
        conversation.lastMessage = testMessage.content;
        conversation.updatedAt = new Date();
        await conversation.save();
        console.log(`✓ Conversation updated with last message`);

        console.log('\n=== All Tests Passed! ✓ ===');
        console.log('\nYour messaging system is working correctly!');
        console.log('\nTo test in the browser:');
        console.log('1. Start the server: npm start');
        console.log('2. Log in with two different users');
        console.log('3. Go to /chats page');
        console.log('4. Select a user from suggested buddies');
        console.log('5. Send a message');
        console.log('6. Check browser console (F12) for detailed logs');

    } catch (error) {
        console.error('\n❌ Error during testing:', error);
        console.error('Stack:', error.stack);
    } finally {
        await mongoose.disconnect();
        console.log('\nDisconnected from MongoDB');
    }
}

// Run the test
testMessagingSystem();
