const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const tripSchema = new Schema({
  // Creator of the trip
  creator: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  
  // Step 1: What & When
  tripName: {
    type: String,
    required: true,
    trim: true
  },
  destination: {
    type: String,
    required: true,
    trim: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  flexibleDates: {
    type: Boolean,
    default: false
  },
  
  // Step 2: How & Why
  tripDescription: {
    type: String,
    required: true,
    trim: true
  },
  budget: {
    type: String,
    enum: ["Budget", "Mid-Range", "Luxury"],
    required: true
  },
  tripPace: {
    type: String,
    enum: ["Fast-Paced", "Relaxed"],
    required: true
  },
  tripVisibility: {
    type: String,
    enum: ["Public", "Private"],
    default: "Public"
  },
  
  // Trip participants
  participants: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending"
    },
    joinedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Trip invitations
  invitations: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: "User"
    },
    sentAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending"
    }
  }],
  
  // Trip status
  status: {
    type: String,
    enum: ["planning", "confirmed", "ongoing", "completed", "cancelled"],
    default: "planning"
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt timestamp before saving
tripSchema.pre("save", function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Trip", tripSchema);
