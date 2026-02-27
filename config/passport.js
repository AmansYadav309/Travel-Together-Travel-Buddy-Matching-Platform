const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const LinkedInStrategy = require('passport-linkedin-oauth2').Strategy;
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');

// Configure Passport Local Strategy using passport-local-mongoose
passport.use(User.createStrategy());

// Configure LinkedIn OAuth Strategy
passport.use(new LinkedInStrategy({
    clientID: process.env.LINKEDIN_KEY,
    clientSecret: process.env.LINKEDIN_SECRET,
    callbackURL: process.env.LINKEDIN_CALLBACK_URL || 'http://localhost:3000/verify/linkedin/callback',
    scope: ['openid', 'profile', 'email'],
    state: true
}, async (accessToken, refreshToken, profile, done) => {
    // This function is called after successful authentication
    // It receives the user's LinkedIn profile data
    try {
        const linkedinData = {
            linkedinId: profile.id,
            email: profile.emails && profile.emails[0] ? profile.emails[0].value : null,
            profileUrl: profile._json.vanityName ? `https://www.linkedin.com/in/${profile._json.vanityName}` : null,
            profile: {
                name: profile.displayName,
                firstName: profile.name ? profile.name.givenName : null,
                lastName: profile.name ? profile.name.familyName : null,
                picture: profile.photos && profile.photos[0] ? profile.photos[0].value : null
            }
        };
        
        // Return the LinkedIn data to be used in the callback route
        return done(null, linkedinData);
    } catch (error) {
        return done(error, null);
    }
}));

// Configure Google OAuth Strategy
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/auth/google/callback',
    scope: ['profile', 'email']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        console.log('Google OAuth - Profile received:', profile.id);
        
        // Check if user already exists with this Google ID
        let user = await User.findOne({ googleId: profile.id });
        
        if (user) {
            console.log('Existing Google user found:', user.email);
            return done(null, user);
        }
        
        // Check if user exists with this email
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
        if (email) {
            user = await User.findOne({ email: email.toLowerCase() });
            
            if (user) {
                // Link Google account to existing user
                user.googleId = profile.id;
                user.authProvider = 'google';
                user.emailVerified = true; // Google emails are already verified
                if (!user.profilePic || user.profilePic.includes('placehold.co')) {
                    user.profilePic = profile.photos && profile.photos[0] ? profile.photos[0].value : user.profilePic;
                }
                await user.save();
                console.log('Linked Google account to existing user:', user.email);
                return done(null, user);
            }
        }
        
        // Create new user
        const username = email ? email.split('@')[0] : profile.displayName || `user${Date.now()}`;
        const newUser = new User({
            email: email,
            username: username,
            googleId: profile.id,
            authProvider: 'google',
            profilePic: profile.photos && profile.photos[0] ? profile.photos[0].value : undefined,
            emailVerified: true, // Google emails are pre-verified
            verified: false // But account verification is separate
        });
        
        // Register without password (Google OAuth users don't need passwords)
        await newUser.save();
        console.log('Created new Google user:', newUser.email);
        
        return done(null, newUser);
    } catch (error) {
        console.error('Google OAuth error:', error);
        return done(error, null);
    }
}));

// Custom serialization to handle both passport-local-mongoose and OAuth users
passport.serializeUser((user, done) => {
    done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);
    } catch (error) {
        done(error, null);
    }
});

module.exports = passport;
