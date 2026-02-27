const nodemailer = require('nodemailer');
const crypto = require('crypto');

/**
 * Email Service for sending verification emails
 */

// Create reusable transporter
const createTransporter = () => {
    const emailService = process.env.EMAIL_SERVICE || 'ethereal';
    
    // Use Ethereal email for testing
    if (emailService === 'ethereal') {
        return nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }
    
    // Use Gmail or other email service
    return nodemailer.createTransport({
        service: emailService,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD
        }
    });
};

/**
 * Generate email verification token
 * @returns {string} Random token
 */
const generateVerificationToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

/**
 * Send email verification link
 * @param {Object} user - User object
 * @param {string} token - Verification token
 * @param {string} baseUrl - Base URL of the application
 */
const sendVerificationEmail = async (user, token, baseUrl) => {
    try {
        const transporter = createTransporter();
        
        const verificationUrl = `${baseUrl}/auth/verify-email/${token}`;
        
        const mailOptions = {
            from: process.env.EMAIL_FROM || '"Travel Together" <noreply@travel-together.com>',
            to: user.email,
            subject: 'Verify Your Email - Travel Together',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px;
                            text-align: center;
                            border-radius: 10px 10px 0 0;
                        }
                        .content {
                            background: #f9f9f9;
                            padding: 30px;
                            border-radius: 0 0 10px 10px;
                        }
                        .button {
                            display: inline-block;
                            padding: 12px 30px;
                            background: #667eea;
                            color: white !important;
                            text-decoration: none;
                            border-radius: 5px;
                            margin: 20px 0;
                        }
                        .footer {
                            text-align: center;
                            margin-top: 20px;
                            font-size: 12px;
                            color: #666;
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>🌍 Travel Together</h1>
                        <p>Welcome to the community!</p>
                    </div>
                    <div class="content">
                        <h2>Hi ${user.username || 'there'}! 👋</h2>
                        <p>Thank you for registering with Travel Together. We're excited to have you join our community of travelers!</p>
                        
                        <p>Please verify your email address by clicking the button below:</p>
                        
                        <div style="text-align: center;">
                            <a href="${verificationUrl}" class="button">
                                Verify Email Address
                            </a>
                        </div>
                        
                        <p>Or copy and paste this link into your browser:</p>
                        <p style="word-break: break-all; color: #667eea;">
                            ${verificationUrl}
                        </p>
                        
                        <p><strong>This link will expire in 24 hours.</strong></p>
                        
                        <p>If you didn't create an account with Travel Together, you can safely ignore this email.</p>
                        
                        <p>Happy travels! ✈️</p>
                        <p>The Travel Together Team</p>
                    </div>
                    <div class="footer">
                        <p>This is an automated email. Please do not reply.</p>
                        <p>&copy; ${new Date().getFullYear()} Travel Together. All rights reserved.</p>
                    </div>
                </body>
                </html>
            `,
            text: `
                Hi ${user.username || 'there'}!
                
                Thank you for registering with Travel Together.
                
                Please verify your email address by visiting this link:
                ${verificationUrl}
                
                This link will expire in 24 hours.
                
                If you didn't create an account with Travel Together, you can safely ignore this email.
                
                Happy travels!
                The Travel Together Team
            `
        };
        
        const info = await transporter.sendMail(mailOptions);
        
        console.log('✅ Verification email sent:', info.messageId);
        
        // For Ethereal, log the preview URL
        if (process.env.EMAIL_SERVICE === 'ethereal') {
            const previewUrl = nodemailer.getTestMessageUrl(info);
            console.log('📧 Preview URL:', previewUrl);
            console.log('📧 Open this URL in your browser to see the email');
        }
        
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending verification email:', error);
        throw error;
    }
};

/**
 * Send welcome email after verification
 * @param {Object} user - User object
 */
const sendWelcomeEmail = async (user) => {
    try {
        const transporter = createTransporter();
        
        const mailOptions = {
            from: process.env.EMAIL_FROM || '"Travel Together" <noreply@travel-together.com>',
            to: user.email,
            subject: 'Welcome to Travel Together! 🎉',
            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.6;
                            color: #333;
                            max-width: 600px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        .header {
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            color: white;
                            padding: 30px;
                            text-align: center;
                            border-radius: 10px 10px 0 0;
                        }
                        .content {
                            background: #f9f9f9;
                            padding: 30px;
                            border-radius: 0 0 10px 10px;
                        }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>🎉 Welcome to Travel Together!</h1>
                    </div>
                    <div class="content">
                        <h2>Hi ${user.username}! 👋</h2>
                        <p>Your email has been successfully verified!</p>
                        
                        <p>You're now part of our travel community. Here's what you can do:</p>
                        <ul>
                            <li>🌍 Find travel buddies with similar interests</li>
                            <li>💬 Chat securely with other travelers</li>
                            <li>📸 Share your travel experiences</li>
                            <li>✅ Verify your identity for increased trust</li>
                        </ul>
                        
                        <p>Start exploring and connecting with fellow travelers!</p>
                        
                        <p>Happy travels! ✈️</p>
                        <p>The Travel Together Team</p>
                    </div>
                </body>
                </html>
            `
        };
        
        await transporter.sendMail(mailOptions);
        console.log('✅ Welcome email sent to:', user.email);
    } catch (error) {
        console.error('❌ Error sending welcome email:', error);
        // Don't throw error for welcome email - it's not critical
    }
};

module.exports = {
    generateVerificationToken,
    sendVerificationEmail,
    sendWelcomeEmail
};
