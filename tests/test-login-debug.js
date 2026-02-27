require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const testAuthentication = async () => {
  await connectDB();
  
  try {
    console.log('\n📊 Listing all users in database:');
    console.log('='.repeat(60));
    
    const users = await User.find({}).select('username email createdAt');
    
    if (users.length === 0) {
      console.log('❌ No users found in database');
    } else {
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. User:`);
        console.log(`   Username: ${user.username}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Created: ${user.createdAt}`);
        console.log(`   ID: ${user._id}`);
      });
    }
    
    console.log('\n' + '='.repeat(60));
    console.log(`\n📈 Total users: ${users.length}\n`);
    
    // Test authentication with a specific email if provided
    const testEmail = process.argv[2];
    const testPassword = process.argv[3];
    
    if (testEmail && testPassword) {
      console.log(`\n🔐 Testing authentication for: ${testEmail}`);
      console.log('='.repeat(60));
      
      const user = await User.findOne({ email: testEmail.toLowerCase() });
      
      if (!user) {
        console.log(`❌ No user found with email: ${testEmail}`);
      } else {
        console.log(`✅ User found: ${user.username}`);
        console.log(`   Email stored in DB: ${user.email}`);
        
        // Test password authentication
        try {
          const result = await user.authenticate(testPassword);
          if (result.user) {
            console.log('✅ Password is CORRECT');
          } else {
            console.log('❌ Password is INCORRECT');
            console.log(`   Error: ${result.error}`);
          }
        } catch (err) {
          console.log('❌ Authentication error:', err.message);
        }
      }
    } else {
      console.log('\n💡 To test login for a specific user, run:');
      console.log('   node test-login-debug.js "email@example.com" "password"');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

testAuthentication();
