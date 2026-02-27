// seeds/seedPosts.js
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });
const connectDB = require("../init/index");
const User = require("./models/user");
const Post = require("./models/feeds");

const seedPosts = async () => {
  try {
    await connectDB();

    const users = await User.find(); // get demo users
    if (!users.length) {
      console.log("❌ No users found. Seed users first!");
      return;
    }

  const posts = [
  {
    author: users[0]._id,
    title: "Solo Travel Safety",
    content: "Essential tips for stress-free travel – from booking hostels to staying safe at night.",
    category: "Safety",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    likes: [users[1]._id, users[2]._id],
    views: 25,
    isFeatured: true,
  },
  {
    author: users[1]._id,
    title: "Budget Travel",
    content: "How to explore more while spending less – flights, stays, and local food hacks!",
    category: "Tip",
    imageUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470",
    likes: [users[0]._id],
    views: 9,
  },
  {
    author: users[2]._id,
    title: "Hidden Gem in Kyoto",
    content: "Just found an amazing hidden garden temple in Kyoto – peaceful and away from tourists!",
    category: "Story",
    imageUrl: "https://images.unsplash.com/photo-1503264116251-35a269479413",
    likes: [users[0]._id, users[3]._id, users[4]._id],
    views: 14,
  },
  {
    author: users[3]._id,
    title: "Backpacking in Europe",
    content: "Budget backpacking through Europe – sharing costs and experiences with fellow travelers!",
    category: "Story",
    imageUrl: "https://images.unsplash.com/photo-1499696010181-8f03b1c5d1fd",
    likes: [users[1]._id],
    views: 5,
  },
  {
    author: users[4]._id,
    title: "Travel Deal Alert",
    content: "✈️ Round-trip flights to Bali from Delhi only $220! Hurry up before prices rise.",
    category: "Deal",
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
    views: 40,
  },
  {
    author: users[0]._id,
    title: "Ask the Community",
    content: "Best way to get around Paris on a budget? Metro or rental bikes?",
    category: "Question",
    imageUrl: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34",
    views: 6,
  },
  {
    author: users[1]._id,
    title: "Mountain Safety",
    content: "New safety features: real-time location sharing for travel buddies in the mountains.",
    category: "Safety",
    imageUrl: "https://images.unsplash.com/photo-1509644851169-2f92d74fd27a",
    views: 40,
    isFeatured: true,
  },
  {
    author: users[2]._id,
    title: "Tips & Insights",
    content: "📦 Pack light, 🛫 fly on weekdays, 🗣️ learn basic phrases in the local language.",
    category: "Tip",
    imageUrl: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1",
    views: 12,
  },
  {
    author: users[3]._id,
    title: "Cultural Experience",
    content: "Witnessed Holi in Mathura – an explosion of colors, music, and happiness!",
    category: "Story",
    imageUrl: "https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7",
    views: 18,
  },
  {
    author: users[4]._id,
    title: "Warning",
    content: "Be careful with taxis at Rome airport – some charge double rates. Always confirm before!",
    category: "Warning",
    imageUrl: "https://images.unsplash.com/photo-1526779259212-756e65ccecd0",
    views: 8,
  },
];


    await Post.deleteMany(); // clear old posts
    await Post.insertMany(posts);

    console.log("✅ Demo posts with images inserted successfully!");
  } catch (err) {
    console.error("❌ Error inserting posts:", err.message);
  } finally {
    process.exit(0);
  }
};

seedPosts();
