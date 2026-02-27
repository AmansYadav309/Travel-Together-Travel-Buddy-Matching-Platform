const mongoose = require("mongoose");
const User = require("../models/user"); // Ensure this path is correct
const sampleUsers = require("./data");
require('dotenv').config({ path: '../.env' });

const seedDB = async () => {
  try {
    // 1. Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB Connected for Seeding");

    // 2. Clear existing users (optional - uncomment if needed)
    // await User.deleteMany({});
    // console.log("🧹 Cleared all existing users.");

    // 3. ✅ CORRECT: Create users using passport-local-mongoose's register method
    let successCount = 0;
    let errorCount = 0;
    
    for (const userData of sampleUsers) {
      try {
        // Extract password from userData
        const { password, ...userFields } = userData;
        
        // Ensure username is always set
        if (!userFields.username && userFields.email) {
          userFields.username = userFields.email.split('@')[0];
        }
        
        // Create user instance without password
        const user = new User(userFields);
        
        // Register user with passport-local-mongoose (handles password hashing)
        await User.register(user, password);
        
        console.log(`✅ Created user: ${userFields.username || userFields.email}`);
        successCount++;
      } catch (err) {
        console.error(`❌ Failed to create user: ${err.message}`);
        errorCount++;
      }
    }

    console.log(`\n🌱 Seeding complete!`);
    console.log(`   ✅ Success: ${successCount} users`);
    console.log(`   ❌ Errors: ${errorCount} users`);

  } catch (err) {
    console.error("❌ Seeding Failed:", err.message);
  } finally {
    // 4. Disconnect from the database
    await mongoose.connection.close();
    console.log("🔌 MongoDB connection closed.");
  }
};

// Run the seeding function
seedDB();

