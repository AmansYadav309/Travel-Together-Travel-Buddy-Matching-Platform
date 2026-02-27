require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const fixUserPassword = async () => {
  await connectDB();
  
  try {
    console.log('\n' + '='.repeat(70));
    console.log('🔧 USER PASSWORD FIX UTILITY');
    console.log('='.repeat(70));
    console.log('\n⚠️  ISSUE: Users were created without proper password hashing.');
    console.log('This utility will help you fix individual user passwords.\n');
    
    const users = await User.find({}).select('email username');
    
    if (users.length === 0) {
      console.log('❌ No users found in database');
      rl.close();
      return;
    }
    
    console.log('📋 Available users:');
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. ${user.email} ${user.username ? `(${user.username})` : '(no username)'}`);
    });
    
    const emailInput = await question('\n📧 Enter the email address of the user to fix: ');
    const email = emailInput.trim().toLowerCase();
    
    const user = await User.findOne({ email });
    
    if (!user) {
      console.log(`\n❌ No user found with email: ${email}`);
      rl.close();
      await mongoose.connection.close();
      return;
    }
    
    console.log(`\n✅ Found user: ${user.email}`);
    
    const newPassword = await question('🔑 Enter new password for this user: ');
    
    if (!newPassword || newPassword.length < 6) {
      console.log('\n❌ Password must be at least 6 characters long');
      rl.close();
      await mongoose.connection.close();
      return;
    }
    
    // Set a username if it's undefined
    if (!user.username) {
      const usernameFromEmail = email.split('@')[0];
      user.username = usernameFromEmail;
      console.log(`\n📝 Setting username to: ${user.username}`);
    }
    
    try {
      // Use setPassword method from passport-local-mongoose
      await user.setPassword(newPassword);
      await user.save();
      
      console.log('\n✅ Password successfully updated!');
      console.log(`   Email: ${user.email}`);
      console.log(`   Username: ${user.username}`);
      console.log(`\n🔐 You can now login with this email and the new password.\n`);
      
    } catch (err) {
      console.error('\n❌ Error setting password:', err.message);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    rl.close();
    await mongoose.connection.close();
    console.log('🔌 Database connection closed\n');
  }
};

// Also provide option to fix all users at once with a default password
const fixAllUsers = async () => {
  await connectDB();
  
  try {
    console.log('\n' + '='.repeat(70));
    console.log('🔧 FIX ALL USERS WITH DEFAULT PASSWORD');
    console.log('='.repeat(70));
    
    const defaultPassword = await question('\n🔑 Enter a default password for ALL users (min 6 chars): ');
    
    if (!defaultPassword || defaultPassword.length < 6) {
      console.log('\n❌ Password must be at least 6 characters long');
      rl.close();
      await mongoose.connection.close();
      return;
    }
    
    const confirm = await question(`\n⚠️  This will reset passwords for ALL users. Type 'yes' to confirm: `);
    
    if (confirm.toLowerCase() !== 'yes') {
      console.log('\n❌ Operation cancelled');
      rl.close();
      await mongoose.connection.close();
      return;
    }
    
    const users = await User.find({});
    console.log(`\n🔄 Processing ${users.length} users...`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (const user of users) {
      try {
        // Set username if undefined
        if (!user.username) {
          user.username = user.email.split('@')[0];
        }
        
        await user.setPassword(defaultPassword);
        await user.save();
        console.log(`✅ Fixed: ${user.email}`);
        successCount++;
      } catch (err) {
        console.error(`❌ Failed for ${user.email}:`, err.message);
        errorCount++;
      }
    }
    
    console.log('\n' + '='.repeat(70));
    console.log('📊 SUMMARY:');
    console.log(`   ✅ Successfully fixed: ${successCount} users`);
    console.log(`   ❌ Errors: ${errorCount} users`);
    console.log(`   🔑 Default password: ${defaultPassword}`);
    console.log('='.repeat(70) + '\n');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    rl.close();
    await mongoose.connection.close();
  }
};

// Check command line arguments
const mode = process.argv[2];

if (mode === '--all') {
  fixAllUsers();
} else {
  fixUserPassword();
}
