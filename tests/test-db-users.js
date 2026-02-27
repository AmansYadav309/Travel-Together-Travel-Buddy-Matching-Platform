const User = require('./models/user');
const mongoose = require('mongoose');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');
        
        const users = await User.find({})
            .select('_id email username verified aadhaarVerified')
            .limit(10);
        
        console.log('\n========== Users in Database ==========\n');
        users.forEach(u => {
            console.log(`ID: ${u._id}`);
            console.log(`Email: ${u.email}`);
            console.log(`Username: ${u.username || 'N/A'}`);
            console.log(`Verified: ${u.verified}`);
            console.log(`Aadhaar Verified: ${u.aadhaarVerified}`);
            console.log('---');
        });
        
        process.exit(0);
    })
    .catch(err => {
        console.error('Error:', err);
        process.exit(1);
    });
