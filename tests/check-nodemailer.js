// Check nodemailer installation
console.log('Checking nodemailer...\n');

try {
    const nodemailer = require('nodemailer');
    console.log('✅ nodemailer loaded successfully');
    console.log('Type of nodemailer:', typeof nodemailer);
    console.log('nodemailer keys:', Object.keys(nodemailer));
    console.log('Type of createTransporter:', typeof nodemailer.createTransporter);
    
    if (typeof nodemailer.createTransporter === 'function') {
        console.log('\n✅ nodemailer.createTransporter is a function!');
    } else {
        console.log('\n❌ nodemailer.createTransporter is NOT a function!');
        console.log('nodemailer object:', nodemailer);
    }
} catch (error) {
    console.log('❌ Error loading nodemailer:', error.message);
}
