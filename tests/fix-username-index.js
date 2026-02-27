require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/user');

const fixUsernameIndex = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');

    console.log('\n' + '='.repeat(70));
    console.log('🔧 FIXING USERNAME INDEX ISSUE');
    console.log('='.repeat(70));

    // Check existing indexes
    console.log('\n📋 Current indexes on users collection:');
    const indexes = await User.collection.indexes();
    indexes.forEach(index => {
      console.log(`   - ${JSON.stringify(index.key)} ${index.unique ? '(UNIQUE)' : ''}`);
    });

    // Drop the username unique index if it exists
    try {
      await User.collection.dropIndex('username_1');
      console.log('\n✅ Dropped username_1 unique index');
    } catch (err) {
      if (err.code === 27) {
        console.log('\n⚠️  username_1 index does not exist (already dropped)');
      } else {
        throw err;
      }
    }

    // Update all users with null/undefined username to have email-based username
    console.log('\n🔄 Updating users with null usernames...');
    const usersWithoutUsername = await User.find({
      $or: [
        { username: null },
        { username: { $exists: false } }
      ]
    });

    console.log(`   Found ${usersWithoutUsername.length} users without username`);

    for (const user of usersWithoutUsername) {
      if (!user.username && user.email) {
        user.username = user.email.split('@')[0];
        await user.save();
        console.log(`   ✅ Set username for ${user.email} -> ${user.username}`);
      }
    }

    console.log('\n' + '='.repeat(70));
    console.log('✅ FIX COMPLETE!');
    console.log('='.repeat(70));
    console.log('\n📝 Summary:');
    console.log('   - Removed unique constraint on username field');
    console.log('   - Updated all users to have valid usernames');
    console.log('   - Registration should now work properly');
    console.log('\n💡 You can now register new users!\n');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed\n');
  }
};

fixUsernameIndex();
