/**
 * Persona Verification Diagnostic Tool
 * This script helps diagnose why the webhook isn't updating the user
 */

const crypto = require('crypto');
require('dotenv').config();

console.log('\n========================================');
console.log('📋 PERSONA VERIFICATION DIAGNOSTICS');
console.log('========================================\n');

// Check environment variables
console.log('1️⃣ Environment Variables Check:');
console.log('   PERSONA_API_KEY:', process.env.PERSONA_API_KEY ? '✅ Set' : '❌ Missing');
console.log('   PERSONA_WEBHOOK_SECRET:', process.env.PERSONA_WEBHOOK_SECRET ? '✅ Set' : '❌ Missing');
console.log('   PERSONA_TEMPLATE_ID:', process.env.PERSONA_TEMPLATE_ID ? '✅ Set' : '❌ Missing');
console.log('   PERSONA_ENVIRONMENT_ID:', process.env.PERSONA_ENVIRONMENT_ID ? '✅ Set' : '❌ Missing');
console.log('   Webhook Secret:', process.env.PERSONA_WEBHOOK_SECRET);

console.log('\n2️⃣ Webhook Signature Test:');
const testPayload = { test: 'data' };
const payloadString = JSON.stringify(testPayload);
const hmac = crypto.createHmac('sha256', process.env.PERSONA_WEBHOOK_SECRET);
hmac.update(payloadString);
const signature = hmac.digest('hex');
console.log('   Sample signature:', signature);
console.log('   Signature length:', signature.length);

console.log('\n3️⃣ Common Issues Checklist:');
console.log('   [ ] Is the server running on port 3000?');
console.log('   [ ] Is ngrok tunnel active and pointing to localhost:3000?');
console.log('   [ ] Did you configure the webhook URL in Persona dashboard?');
console.log('   [ ] Did you select "inquiry.completed" and "inquiry.approved" events?');
console.log('   [ ] Is the webhook secret in .env the same as in Persona dashboard?');
console.log('   [ ] Are you testing with a logged-in user?');
console.log('   [ ] Did you check the user ID being sent to Persona?');

console.log('\n4️⃣ Testing Steps:');
console.log('   Step 1: Start your server (npm run dev)');
console.log('   Step 2: Start ngrok (ngrok http 3000)');
console.log('   Step 3: Login to your app and go to /verify');
console.log('   Step 4: Open browser console and check the referenceId');
console.log('   Step 5: Click "Start Identity Verification"');
console.log('   Step 6: Complete the verification in Persona');
console.log('   Step 7: Check server logs for webhook');
console.log('   Step 8: Check if user was found in database');

console.log('\n5️⃣ Debug Commands:');
console.log('   Test webhook endpoint:');
console.log('   curl http://localhost:3000/verify/webhook/test -H "Content-Type: application/json" -d "{\\"userId\\":\\"YOUR_USER_ID\\"}"');
console.log('\n   Check user status:');
console.log('   curl http://localhost:3000/verify/debug/status -H "Cookie: YOUR_SESSION_COOKIE"');

console.log('\n6️⃣ Likely Root Causes:');
console.log('   🔴 User ID mismatch: The reference-id from Persona doesn\'t match any user');
console.log('      Solution: Check what user._id is being sent to Persona');
console.log('   🔴 Webhook not reaching server: ngrok tunnel not configured');
console.log('      Solution: Configure webhook URL in Persona dashboard');
console.log('   🔴 Signature mismatch: Wrong webhook secret');
console.log('      Solution: Verify webhook secret matches Persona dashboard');
console.log('   🔴 Database connection issue: User exists but not found');
console.log('      Solution: Check MongoDB connection and user collection');

console.log('\n========================================');
console.log('Next: Start your server and test with:');
console.log('node test-persona-webhook.js');
console.log('========================================\n');
