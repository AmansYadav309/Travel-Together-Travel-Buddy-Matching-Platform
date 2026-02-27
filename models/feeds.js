const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    trim: true,
  },
  content: {
    type: String,
    required: [true, 'Post content cannot be empty.'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['Story', 'Deal', 'Warning', 'Question', 'Tip', 'Safety', 'Destination'],
    required: true,
  },
  // Layer 2: Dynamic Status (What I Need Right Now)
  postType: {
    type: String,
    enum: [
      "Utility Partner",        // Need help with logistics (taxi, tickets, etc.)
      "Social Grazer",          // Looking for casual hangout/meal companions
      "Activity Buddy",         // Need partner for specific activity (hiking, museum, etc.)
      "Local Intel",            // Asking for advice/recommendations
      "Safety Check",           // Looking for safety partner or sharing warnings
      "Accommodation Share",    // Looking to split room/hostel costs
      "Travel Companion",       // Looking for longer-term travel buddy
      "General Story"           // Just sharing experiences, no specific need
    ],
    default: "General Story"
  },
  imageUrl: {
    type: String, // for post images
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: String,
    createdAt: { type: Date, default: Date.now },
  }],
  tags: [{
    type: String,
    trim: true,
  }],
  views: {
    type: Number,
    default: 0,
  },
  isFeatured: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Post', postSchema);
