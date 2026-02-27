const http = require('http');
const crypto = require('crypto');

const userId = "68eeaab65f143388c1107556";
const webhookSecret = "wbhsec_93fdecae-45fa-4366-a57f-0ef083722fe0";

const payload = JSON.stringify({
    type: "inquiry.approved",
    data: {
        type: "inquiry",
        id: "inq_dqzB7LBnfqE2oh86ggZ7KpQzc7fM",
        attributes: {
            status: "approved",
            "reference-id": userId
        }
    }
});

// Create signature
const hmac = crypto.createHmac('sha256', webhookSecret);
hmac.update(payload);
const signature = hmac.digest('hex');

console.log('\n========================================');
console.log('Testing Webhook with Node.js');
console.log('========================================');
console.log('User ID:', userId);
console.log('Payload:', payload);
console.log('Signature:', signature);
console.log('');

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/verify/webhook',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Persona-Signature': signature
    }
};

const req = http.request(options, (res) => {
    console.log(`Status Code: ${res.statusCode}`);
    console.log('Headers:', JSON.stringify(res.headers, null, 2));
    
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        console.log('\nResponse Body:', data);
        
        if (res.statusCode === 200) {
            console.log('\n✅ SUCCESS!');
        } else {
            console.log('\n❌ FAILED!');
        }
    });
});

req.on('error', (error) => {
    console.error('Error:', error);
});

req.write(payload);
req.end();
