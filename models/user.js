const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
  reviewer: { type: Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, trim: true },
  createdAt: { type: Date, default: Date.now },
});

const userSchema = new Schema({
  // Note: passport-local-mongoose will automatically add 'username' and 'password' (hashed) fields.
  // We only need to define the fields it DOESN'T manage.
  email: {
    type: String,
    required: true,
    unique: true, 
    lowercase: true,
  },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other"],
  },
  age: Number,
  location: String,
  bio: String,
  profilePic: {
      type: String,
      default: 'https://placehold.co/200x200/EFEFEF/333?text=User'
  },
  // Layer 1: Permanent Profile (Travel DNA)
  travelDNA: {
    motives: [{
      type: String,
      enum: [
        "Adventurer",
        "Foodie",
        "Cultural Explorer",
        "Beach Bum",
        "Nature Lover",
        "Party Animal",
        "Photographer",
        "Spiritual Seeker",
        "History Buff",
        "Thrill Seeker"
      ]
    }],
    pace: {
      type: String,
      enum: [
        "Itinerary Packer",
        "Spontaneous Wanderer",
        "Slowmad"
      ]
    },
    logistics: {
      type: String,
      enum: [
        "Backpacker (Hostels)",
        "Comfort Cruiser (Hotels/Airbnb)",
        "Luxury Traveler",
        "Mixed (Depends on Trip)"
      ]
    },
    soloStyle: {
      type: String,
      enum: [
        "Independent Introvert",
        "Extroverted Connector",
        "Purpose-Driven Loner",
        "Hesitant First-Timer"
      ]
    }
  },
  // Legacy fields (deprecated but kept for backward compatibility)
  travelPreferences: {
    frequency: {
      type: String,
      enum: ["Rarely", "Sometimes", "Often", "Very Often"],
    },
    travelType: {
      type: String,
      enum: ["Adventure", "Leisure", "Business", "Cultural", "Solo", "Group"],
    },
    budgetPreference: {
      type: String,
      enum: ["Low", "Medium", "High", "Luxury"],
    },
    tripPlanningStyle: {
      type: String,
      enum: ["Spontaneous", "Planned", "Flexible"],
    },
    preferredDestinations: [String],
  },
  travelStyle: {
    type: String,
  },
  travelScore: {
    type: Number,
    default: 0,
  },
  totalTrips: {
    type: Number,
    default: 0,
  },
  trustScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  profileCompletionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  verified: { type: Boolean, default: false },
  emailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String },
  emailVerificationExpires: { type: Date },
  aadhaarVerified: { type: Boolean, default: false },
  linkedinVerified: { type: Boolean, default: false },
  linkedinProfileUrl: { type: String },
  // Google OAuth fields
  googleId: { type: String },
  authProvider: { 
    type: String, 
    enum: ['local', 'google', 'linkedin'],
    default: 'local' 
  },
  reviews: [reviewSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// This line adds the passport-local-mongoose plugin to your schema.
// It automatically handles the username, hashing the password, and adding all necessary methods.
// Configure to use email as username field
userSchema.plugin(passportLocalMongoose, {
  usernameField: 'email',
  usernameLowerCase: true,
  usernameUnique: false // Don't create unique index on username field
});

module.exports = mongoose.model("User", userSchema);

