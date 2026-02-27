/**
 * Setup Script for Email Verification & Google OAuth
 * Run this to verify your configuration is correct
 */

require('dotenv').config();
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m'
};

console.log('\n' + colors.blue + '═══════════════════════════════════════════════════════════════' + colors.reset);
console.log(colors.blue + '   Email Verification & Google OAuth - Configuration Check' + colors.reset);
console.log(colors.blue + '═══════════════════════════════════════════════════════════════' + colors.reset + '\n');

let allGood = true;

// Check Email Configuration
console.log(colors.blue + '📧 Email Configuration:' + colors.reset);
if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
    console.log(colors.green + '  ✓ EMAIL_USER: ' + colors.reset + process.env.EMAIL_USER);
    console.log(colors.green + '  ✓ EMAIL_PASSWORD: ' + colors.reset + '********');
    console.log(colors.green + '  ✓ EMAIL_SERVICE: ' + colors.reset + (process.env.EMAIL_SERVICE || 'gmail'));
} else {
    console.log(colors.red + '  ✗ EMAIL_USER not configured' + colors.reset);
    console.log(colors.red + '  ✗ EMAIL_PASSWORD not configured' + colors.reset);
    console.log(colors.yellow + '  ⚠ Email verification will not work until configured!' + colors.reset);
    allGood = false;
}

// Check Google OAuth Configuration
console.log('\n' + colors.blue + '🔐 Google OAuth Configuration:' + colors.reset);
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    const clientIdValid = process.env.GOOGLE_CLIENT_ID.includes('.apps.googleusercontent.com') || 
                          process.env.GOOGLE_CLIENT_ID !== 'your-google-client-id-here';
    
    if (clientIdValid) {
        console.log(colors.green + '  ✓ GOOGLE_CLIENT_ID: ' + colors.reset + process.env.GOOGLE_CLIENT_ID.substring(0, 20) + '...');
        console.log(colors.green + '  ✓ GOOGLE_CLIENT_SECRET: ' + colors.reset + '********');
        console.log(colors.green + '  ✓ GOOGLE_CALLBACK_URL: ' + colors.reset + (process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback'));
    } else {
        console.log(colors.yellow + '  ⚠ GOOGLE_CLIENT_ID: Not configured (using placeholder)' + colors.reset);
        console.log(colors.yellow + '  ⚠ Google OAuth will not work until configured!' + colors.reset);
        allGood = false;
    }
} else {
    console.log(colors.red + '  ✗ GOOGLE_CLIENT_ID not configured' + colors.reset);
    console.log(colors.red + '  ✗ GOOGLE_CLIENT_SECRET not configured' + colors.reset);
    console.log(colors.yellow + '  ⚠ Google OAuth will not work until configured!' + colors.reset);
    allGood = false;
}

// Check MongoDB Configuration
console.log('\n' + colors.blue + '💾 MongoDB Configuration:' + colors.reset);
if (process.env.MONGO_URI) {
    console.log(colors.green + '  ✓ MONGO_URI: ' + colors.reset + process.env.MONGO_URI);
} else {
    console.log(colors.red + '  ✗ MONGO_URI not configured' + colors.reset);
    allGood = false;
}

// Summary
console.log('\n' + colors.blue + '═══════════════════════════════════════════════════════════════' + colors.reset);
if (allGood) {
    console.log(colors.green + '✅ All configurations are set! You can start the server.' + colors.reset);
} else {
    console.log(colors.yellow + '⚠️  Some configurations are missing. Please update your .env file.' + colors.reset);
}
console.log(colors.blue + '═══════════════════════════════════════════════════════════════' + colors.reset + '\n');

// Next Steps
console.log(colors.blue + '📋 Next Steps:' + colors.reset);
console.log('  1. Update .env file with your credentials');
console.log('  2. For Gmail: Get app password from Google Account settings');
console.log('  3. For Google OAuth: Create credentials in Google Cloud Console');
console.log('  4. Run: npm start');
console.log('  5. Test registration at: http://localhost:3000/auth');
console.log('  6. Check email verification at: http://localhost:3000/verify');
console.log('\n' + colors.blue + '📖 For detailed setup instructions, read: EMAIL-GOOGLE-AUTH-GUIDE.md' + colors.reset + '\n');
