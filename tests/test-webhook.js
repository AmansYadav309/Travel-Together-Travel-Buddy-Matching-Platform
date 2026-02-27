/**
 * Test Webhook Script
 * This simulates a Persona webhook to test if your endpoint is working
 */

const crypto = require('crypto');

// Your user ID from the screenshot
const userId = "68f0b46dd58fc535c0cf3ae2";

// Simulated Persona webhook payload
const webhookPayload = {
    type: "inquiry.approved",
    data: {
        type: "inquiry",
        id: "inq_test123",
        attributes: {
            status: "approved",
            "reference-id": userId,
            // Also include alternative formats
            referenceId: userId,
            fields: {
                "reference-id": {
                    value: userId
                }
            }
        }
    }
};

// Create signature
const secret = process.env.PERSONA_WEBHOOK_SECRET || "wbhsec_d27eff66-f1b4-4569-9482-a967e1d07494";
const payload = JSON.stringify(webhookPayload);
const hmac = crypto.createHmac('sha256', secret);
hmac.update(payload);
const signature = hmac.digest('hex');

console.log('\n=== Test Webhook Data ===');
console.log('User ID:', userId);
console.log('Signature:', signature);
console.log('Payload:', JSON.stringify(webhookPayload, null, 2));
console.log('\n=== Send this request ===');
console.log('\nUsing curl:');
console.log(`curl -X POST http://localhost:3000/verify/webhook \\
  -H "Content-Type: application/json" \\
  -H "Persona-Signature: ${signature}" \\
  -d '${payload}'`);

console.log('\n=== Or test without signature (using test endpoint) ===');
console.log(`curl -X POST http://localhost:3000/verify/webhook/test \\
  -H "Content-Type: application/json" \\
  -d '${payload}'`);

console.log('\n');
