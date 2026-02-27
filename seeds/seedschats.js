
const mongoose = require("mongoose");
const User = require("../models/user"); // Ensure this path is correct
const Conversation = require("../models/conversation"); // Ensure this path is correct
const Message = require("../models/message"); // Ensure this path is correct
require('dotenv').config({ path: '../.env' });

const seedChats = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB Connected for Chat Seeding");

        // Clear existing chat data
        await Conversation.deleteMany({});
        await Message.deleteMany({});
        console.log("🧹 Cleared existing conversations and messages.");

        // Get your existing seeded users
        const aman = await User.findOne({ email: 'amansyadav309@gmail.com' });
        const hrutuja = await User.findOne({ email: 'hrutujaumratkar123@gmail.com' });
        const liam = await User.findOne({ email: 'liam.o@example.com' });
        const isabella = await User.findOne({ email: 'isabella.r@example.com' });

        if (!aman || !hrutuja || !liam || !isabella) {
            throw new Error("Could not find all required seed users. Please run the user seed script first.");
        }

        // --- Create a 1-on-1 conversation between Aman and Liam ---
        const convo1 = new Conversation({
            participants: [aman._id, liam._id],
            lastMessage: "Sounds good, let's coordinate closer to the date."
        });
        await convo1.save();

        // Add a few messages to this conversation
        await Message.insertMany([
            { conversationId: convo1._id, sender: aman._id, content: "Hey Liam, saw you're a Flexible Adventurer too. Great match!" },
            { conversationId: convo1._id, sender: liam._id, content: "Awesome! Yeah, your profile looks cool. Where are you thinking of going next?" },
            { conversationId: convo1._id, sender: aman._id, content: "I was thinking about a hiking trip in the Himalayas. Interested?" },
            { conversationId: convo1._id, sender: liam._id, content: "Definitely! I've always wanted to go. Sounds good, let's coordinate closer to the date." },
        ]);

        // --- Create a 1-on-1 conversation between Hrutuja and Isabella ---
        const convo2 = new Conversation({
            participants: [hrutuja._id, isabella._id],
            lastMessage: "Perfect! I'll send you my itinerary."
        });
        await convo2.save();
        
        await Message.insertMany([
            { conversationId: convo2._id, sender: hrutuja._id, content: "Hi Isabella! Your passion for cultural trips is inspiring." },
            { conversationId: convo2._id, sender: isabella._id, content: "Thank you! Yours as well. I saw you're also a 'Planned Culturalist'. We'd probably travel very well together." },
            { conversationId: convo2._id, sender: hrutuja._id, content: "I agree! Let's plan a trip to explore the museums in Europe." },
            { conversationId: convo2._id, sender: isabella._id, content: "Perfect! I'll send you my itinerary." },
        ]);

        console.log("🌱 Seeded 2 conversations with messages.");

    } catch (err) {
        console.error("❌ Chat Seeding Failed:", err.message);
    } finally {
        await mongoose.connection.close();
        console.log("🔌 MongoDB connection closed.");
    }
};

seedChats();
