const mongoose = require("mongoose");
const User = require("../models/user");
const sampleUsers = require("../seeds/data");
require("dotenv").config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing users
    await User.deleteMany({});
    console.log("🧹 Cleared existing users");

    // Create users with proper schema mapping
    const usersToCreate = sampleUsers.map(user => {
      return {
        userData: {
          username: user.username || user.email.split('@')[0],
          email: user.email,
          gender: user.gender,
          age: user.age,
          location: user.location,
          bio: user.bio,
          profilePic: user.profilePicture,
          travelPreferences: {
            frequency: user.travelPreferences.budget === 'Budget' ? 'Sometimes' : 'Often',
            travelType: user.travelPreferences.motivation === 'Adventure' ? 'Adventure' : 'Cultural',
            budgetPreference: user.travelPreferences.budget === 'Budget' ? 'Low' : 
                             user.travelPreferences.budget === 'Mid-Range' ? 'Medium' : 'High',
            tripPlanningStyle: user.travelPreferences.planning === 'Spontaneous' ? 'Spontaneous' :
                              user.travelPreferences.planning === 'Planner' ? 'Planned' : 'Flexible',
            preferredDestinations: []
          },
          travelStyle: user.travelStyle,
          verified: user.isVerified,
          travelScore: user.trustScore,
          totalTrips: Math.floor(Math.random() * 20) + 1,
          aadhaarVerified: user.isVerified,
          linkedinVerified: user.isVerified
        },
        password: user.password
      };
    });

    // ✅ CORRECT: Create users using passport-local-mongoose's register method
    for (const { userData, password } of usersToCreate) {
      try {
        const user = new User(userData);
        await User.register(user, password);
        console.log(`✅ Created user: ${userData.username} (${userData.email})`);
      } catch (err) {
        console.error(`❌ Failed to create ${userData.email}:`, err.message);
      }
    }

    console.log(`🌱 Successfully seeded ${usersToCreate.length} users`);

  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    console.error("Full error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Connection closed");
  }
};

// Run the seeding
seedDatabase();

