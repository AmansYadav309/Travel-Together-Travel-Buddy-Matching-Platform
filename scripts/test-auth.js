const mongoose = require("mongoose");
const User = require("../models/user");
require("dotenv").config();

const testAuthentication = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB for testing");

    // Test 1: Find a user
    const user = await User.findOne({ email: 'ava.p@example.com' });
    if (!user) {
      console.log("❌ No user found. Please run the seeds first.");
      return;
    }
    console.log("✅ User found:", user.username);

    // Test 2: Test password comparison
    const isPasswordValid = await user.comparePassword('password123');
    console.log("✅ Password validation:", isPasswordValid ? "PASSED" : "FAILED");

    // Test 3: Test invalid password
    const isInvalidPassword = await user.comparePassword('wrongpassword');
    console.log("✅ Invalid password test:", !isInvalidPassword ? "PASSED" : "FAILED");

    // Test 4: Test public profile method
    const publicProfile = user.getPublicProfile();
    console.log("✅ Public profile (no password):", publicProfile.password ? "FAILED" : "PASSED");

    // Test 5: Test findByCredentials method
    const foundUser = await User.findByCredentials('ava.p@example.com', 'password123');
    console.log("✅ findByCredentials:", foundUser ? "PASSED" : "FAILED");

    console.log("\n🎉 All authentication tests completed!");

  } catch (error) {
    console.error("❌ Test failed:", error.message);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Connection closed");
  }
};

// Run the test
testAuthentication();

