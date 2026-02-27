/**
 * Manually fix user verification status
 * Use this to update a specific user's verification
 */

const User = require('./models/user');
const mongoose = require('mongoose');
const { updateUserTrustScore } = require('./utils/trustScore');
require('dotenv').config();

// USER ID to fix - CHANGE THIS
const USER_ID = '68eeaab65f143388c1107558'; // prakashwagh@gmail.com

async function fixUser() {
    try {
        console.log('\n========================================');
        console.log('🔧 FIXING USER VERIFICATION');
        console.log('========================================\n');

        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB\n');

        const user = await User.findById(USER_ID);
        
        if (!user) {
            console.error('❌ User not found with ID:', USER_ID);
            process.exit(1);
        }

        console.log('📋 User Found:');
        console.log('   Email:', user.email);
        console.log('   Current verified:', user.verified);
        console.log('   Current aadhaarVerified:', user.aadhaarVerified);
        console.log('   Current trustScore:', user.trustScore);
        console.log('\n🔄 Updating verification status...\n');

        // Update verification
        user.verified = true;
        user.aadhaarVerified = true;
        await user.save();

        console.log('✅ User updated in database');
        console.log('   New verified:', user.verified);
        console.log('   New aadhaarVerified:', user.aadhaarVerified);

        // Update trust score
        console.log('\n🔢 Recalculating trust score...');
        const trustScoreResult = await updateUserTrustScore(user._id);
        
        // Fetch updated user
        const updatedUser = await User.findById(USER_ID);
        console.log('✅ Trust score updated:', updatedUser.trustScore);

        console.log('\n========================================');
        console.log('✅ USER VERIFICATION FIXED');
        console.log('========================================\n');

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

fixUser();
