/**
 * Test Persona Webhook - Simulate real webhook to debug the issue
 */

const crypto = require('crypto');
require('dotenv').config();

// Test with a real user ID from your database
const TEST_USER_ID = '68eeaab65f143388c1107558'; // prakashwagh@gmail.com

// Simulated Persona webhook payload - matching real Persona format
const webhookPayload = {
    data: {
        type: 'inquiry',
        id: 'inq_test_' + Date.now(),
        attributes: {
            status: 'approved',
            'reference-id': TEST_USER_ID,
            // Also include alternative formats for testing
            referenceId: TEST_USER_ID
        }
    },
    type: 'inquiry.approved'
};

// Create HMAC signature
const secret = process.env.PERSONA_WEBHOOK_SECRET;
const payload = JSON.stringify(webhookPayload);
const hmac = crypto.createHmac('sha256', secret);
hmac.update(payload);
const signature = hmac.digest('hex');

console.log('\n========================================');
console.log('🧪 TESTING PERSONA WEBHOOK');
console.log('========================================\n');
console.log('Test User ID:', TEST_USER_ID);
console.log('Webhook Secret:', secret);
console.log('Signature:', signature);
console.log('\nPayload:', JSON.stringify(webhookPayload, null, 2));
console.log('\n========================================');
console.log('Sending webhook to local server...');
console.log('========================================\n');

// Send webhook to local server
fetch('http://localhost:3000/verify/webhook', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Persona-Signature': signature
    },
    body: payload
})
.then(response => response.json())
.then(data => {
    console.log('\n✅ Response received:');
    console.log(JSON.stringify(data, null, 2));
    console.log('\n========================================');
    console.log('Check your server logs above for details');
    console.log('========================================\n');
})
.catch(error => {
    console.error('\n❌ Error:', error.message);
    console.log('\nMake sure your server is running on http://localhost:3000');
});
