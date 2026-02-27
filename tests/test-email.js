/**
 * Test Email Configuration
 * Run this to verify email sending works
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
    console.log('\n🧪 Testing Email Configuration...\n');
    
    try {
        // Check environment variables
        console.log('📋 Configuration:');
        console.log('  EMAIL_SERVICE:', process.env.EMAIL_SERVICE);
        console.log('  EMAIL_USER:', process.env.EMAIL_USER);
        console.log('  EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✓ Set' : '✗ Not set');
        console.log('');
        
        // Create transporter
        const emailService = process.env.EMAIL_SERVICE || 'ethereal';
        let transporter;
        
        if (emailService === 'ethereal') {
            console.log('📧 Using Ethereal Email (test mode)');
            transporter = nodemailer.createTransport({
                host: 'smtp.ethereal.email',
                port: 587,
                secure: false,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASSWORD
                }
            });
        } else {
            console.log('📧 Using Gmail');
            transporter = nodemailer.createTransport({
                service: emailService,
                auth: {
                    user: process.env.EMAIL_USER,
                    pass: process.env.EMAIL_PASSWORD
                }
            });
        }
        
        // Test connection
        console.log('🔌 Testing connection...');
        await transporter.verify();
        console.log('✅ Connection successful!\n');
        
        // Send test email
        console.log('📤 Sending test email...');
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM || '"Travel Together" <noreply@travel-together.com>',
            to: process.env.EMAIL_USER,
            subject: 'Test Email - Travel Together',
            html: `
                <h1>✅ Email Configuration Successful!</h1>
                <p>Your email service is working correctly.</p>
                <p>This is a test email from Travel Together.</p>
            `,
            text: 'Email configuration successful! This is a test email from Travel Together.'
        });
        
        console.log('✅ Test email sent!');
        console.log('   Message ID:', info.messageId);
        
        // Show preview URL for Ethereal
        if (emailService === 'ethereal') {
            const previewUrl = nodemailer.getTestMessageUrl(info);
            console.log('\n📧 Preview URL:', previewUrl);
            console.log('   Open this URL in your browser to view the email\n');
        }
        
        console.log('🎉 All tests passed! Email service is ready.\n');
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('\n💡 Troubleshooting:');
        console.error('   1. Check your .env file has correct credentials');
        console.error('   2. For Ethereal: Visit https://ethereal.email to create account');
        console.error('   3. For Gmail: Use app-specific password (requires 2FA)');
        console.error('   4. Make sure EMAIL_SERVICE is set correctly\n');
    }
}

testEmail();
