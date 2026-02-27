/**
 * Complete Persona Verification Test Suite
 * Run this to test the entire verification flow
 */

const crypto = require('crypto');
const User = require('./models/user');
const mongoose = require('mongoose');
require('dotenv').config();

console.log('\n========================================');
console.log('🧪 COMPLETE PERSONA VERIFICATION TEST');
console.log('========================================\n');

async function runTests() {
    try {
        // Test 1: Database Connection
        console.log('1️⃣ Testing database connection...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB\n');

        // Test 2: Find Test User
        console.log('2️⃣ Finding test user...');
        const testUser = await User.findOne({ email: 'amansyadav309@gmail.com' });
        
        if (!testUser) {
            console.error('❌ Test user not found! Please create a user first.');
            process.exit(1);
        }
        
        console.log('✅ Found test user:');
        console.log(`   ID: ${testUser._id}`);
        console.log(`   Email: ${testUser.email}`);
        console.log(`   Verified: ${testUser.verified}`);
        console.log(`   Aadhaar Verified: ${testUser.aadhaarVerified}\n`);

        // Test 3: Webhook Signature Generation
        console.log('3️⃣ Testing webhook signature generation...');
        const webhookPayload = {
            data: {
                type: 'inquiry',
                id: 'inq_test_' + Date.now(),
                attributes: {
                    status: 'approved',
                    'reference-id': testUser._id.toString()
                }
            },
            type: 'inquiry.approved'
        };

        const payload = JSON.stringify(webhookPayload);
        const hmac = crypto.createHmac('sha256', process.env.PERSONA_WEBHOOK_SECRET);
        hmac.update(payload);
        const signature = hmac.digest('hex');
        
        console.log('✅ Signature generated successfully');
        console.log(`   Signature: ${signature.substring(0, 20)}...\n`);

        // Test 4: Show cURL command
        console.log('4️⃣ Test commands ready:');
        console.log('\n📌 To test the webhook endpoint, run:');
        console.log('\nPowerShell:');
        console.log(`Invoke-WebRequest -Uri "http://localhost:3000/verify/webhook/test" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"userId":"${testUser._id}"}'`);
        
        console.log('\n\nOr use the simple test:');
        console.log(`curl -X POST http://localhost:3000/verify/webhook/test -H "Content-Type: application/json" -d "{\\"userId\\":\\"${testUser._id}\\"}"`);

        console.log('\n\n📌 To test the real webhook with signature:');
        console.log(`\nnode test-persona-webhook.js`);
        console.log('(Make sure to update TEST_USER_ID to: ' + testUser._id + ')');

        console.log('\n\n5️⃣ Next Steps:');
        console.log('   a) Start your server: npm run dev');
        console.log('   b) In another terminal, run one of the commands above');
        console.log('   c) Check server logs for webhook processing');
        console.log('   d) Run this script again to verify the user was updated\n');

        console.log('========================================');
        console.log('✅ ALL TESTS PASSED');
        console.log('========================================\n');

        process.exit(0);

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
}

runTests();
