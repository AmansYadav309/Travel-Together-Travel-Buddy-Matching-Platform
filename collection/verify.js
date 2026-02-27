const express = require('express');
const router = express.Router();
const passport = require('passport');
const crypto = require('crypto');
const User = require('../models/user');
const { isAuthenticated } = require('../middleware/auth');
const { updateUserTrustScore } = require('../utils/trustScore');

/**
 * Verify Persona webhook signature
 * Persona uses versioned signatures: t=timestamp,v1=signature_hash
 * @param {Buffer} rawBody - Raw request body
 * @param {string} signatureHeader - Signature from Persona-Signature header
 * @param {string} secret - Webhook secret
 * @returns {boolean} - True if signature is valid
 */
function verifyWebhookSignature(rawBody, signatureHeader, secret) {
    try {
        // Parse Persona signature format: t=timestamp,v1=hash
        const parts = signatureHeader.split(',');
        let timestamp = '';
        let signature = '';
        
        for (const part of parts) {
            const [key, value] = part.split('=');
            if (key === 't') {
                timestamp = value;
            } else if (key === 'v1') {
                signature = value;
            }
        }
        
        if (!timestamp || !signature) {
            console.error('❌ Invalid signature format');
            return false;
        }
        
        // Create the signed payload: timestamp.rawBody
        const signedPayload = timestamp + '.' + rawBody.toString();
        
        // Calculate expected signature
        const hmac = crypto.createHmac('sha256', secret);
        hmac.update(signedPayload);
        const expectedSignature = hmac.digest('hex');
        
        console.log('🔐 Timestamp:', timestamp);
        console.log('🔐 Expected signature:', expectedSignature);
        console.log('🔐 Received signature:', signature);
        
        // Compare signatures (case-insensitive)
        return expectedSignature.toLowerCase() === signature.toLowerCase();
    } catch (error) {
        console.error('Error verifying webhook signature:', error);
        return false;
    }
}

// Main verification page
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.render('verification.ejs', { 
            show_nav_Footer: true,
            user: user,
            success: req.flash('success'),
            error: req.flash('error')
        });
    } catch (err) {
        req.flash('error', 'Error loading verification page');
        res.redirect('/home');
    }
});

// LinkedIn OAuth Routes
// Step 1: Initiate LinkedIn OAuth flow
router.get('/linkedin', isAuthenticated, passport.authenticate('linkedin', {
    state: 'SOME_RANDOM_STATE_STRING' // For security
}));

// Step 2: LinkedIn OAuth callback
router.get('/linkedin/callback', 
    isAuthenticated,
    passport.authenticate('linkedin', { 
        failureRedirect: '/verify',
        failureFlash: 'LinkedIn verification failed. Please try again.',
        session: false // Don't create a new session, we already have one
    }),
    async (req, res) => {
        try {
            // Get the LinkedIn data from passport (available in req.user from the strategy)
            const linkedinData = req.user;
            
            // Get the actual logged-in user from the session
            const userId = req.session.passport.user;
            const currentUser = await User.findById(userId);
            
            if (!currentUser) {
                req.flash('error', 'User not found');
                return res.redirect('/verify');
            }
            
            // Update user's LinkedIn verification status
            currentUser.linkedinVerified = true;
            
            // You can optionally store the LinkedIn profile URL
            if (linkedinData.profileUrl) {
                currentUser.linkedinProfileUrl = linkedinData.profileUrl;
            }
            
            await currentUser.save();
            
            // Recalculate trust score
            await updateUserTrustScore(currentUser._id);
            
            req.flash('success', 'LinkedIn account connected successfully! Your trust score has been updated.');
            res.redirect('/verify');
            
        } catch (error) {
            console.error('LinkedIn verification error:', error);
            req.flash('error', 'An error occurred during LinkedIn verification');
            res.redirect('/verify');
        }
    }
);

// Disconnect LinkedIn
router.post('/linkedin/disconnect', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        user.linkedinVerified = false;
        user.linkedinProfileUrl = undefined;
        await user.save();
        
        // Recalculate trust score
        await updateUserTrustScore(user._id);
        
        req.flash('success', 'LinkedIn account disconnected');
        res.redirect('/verify');
    } catch (error) {
        console.error('LinkedIn disconnect error:', error);
        req.flash('error', 'Error disconnecting LinkedIn account');
        res.redirect('/verify');
    }
});

// =====================================================
// PERSONA GOVERNMENT ID VERIFICATION
// =====================================================

/**
 * Debug route - verify webhook route is registered
 */
router.get('/webhook', (req, res) => {
    res.json({ message: 'Webhook GET endpoint working - use POST for actual webhook' });
});

/**
 * Persona Webhook Handler
 * This endpoint receives webhook events from Persona when verification is completed
 * IMPORTANT: This route must use raw body parser for signature verification
 */
router.post('/webhook', async (req, res) => {
    console.log('\n🔔 WEBHOOK HIT!');
    console.log('Method:', req.method);
    console.log('Path:', req.path);
    console.log('Content-Type:', req.headers['content-type']);
    console.log('Body type:', typeof req.body);
    console.log('Body is Buffer:', Buffer.isBuffer(req.body));
    
    try {
        console.log('\n========================================');
        console.log('🔔 Persona webhook received at:', new Date().toISOString());
        console.log('========================================');
        
        // Log all headers for debugging
        console.log('📨 Request headers:', JSON.stringify(req.headers, null, 2));
        
        // Get the signature from headers (try multiple formats)
        const signature = req.headers['persona-signature'] || 
                         req.headers['Persona-Signature'] ||
                         req.headers['x-persona-signature'];
        
        if (!signature) {
            console.error('❌ No signature found in webhook request');
            console.error('All headers:', Object.keys(req.headers));
            return res.status(400).json({ error: 'No signature provided' });
        }

        console.log('🔐 Signature found:', signature);
        console.log('🔐 Verifying signature...');

        // Verify the webhook signature
        const isValid = verifyWebhookSignature(
            req.body,
            signature,
            process.env.PERSONA_WEBHOOK_SECRET
        );

        if (!isValid) {
            console.error('❌ Webhook signature verification failed');
            console.error('Expected signature (from our calculation)');
            console.error('Received signature:', signature);
            console.error('Body length:', req.body.length);
            console.error('Body preview:', req.body.toString().substring(0, 200));
            return res.status(400).json({ error: 'Invalid signature' });
        }

        console.log('✅ Webhook signature verified successfully');

        // Parse the JSON body
        const event = JSON.parse(req.body.toString());
        
        console.log('📋 Full webhook payload:', JSON.stringify(event, null, 2));
        
        // Persona wraps events in a specific structure
        // The actual event name is in: event.data.attributes.name
        // The inquiry data is in: event.data.attributes.payload.data
        const eventName = event.data?.attributes?.name;
        console.log('📋 Event name:', eventName);

        // Handle inquiry.completed or inquiry.approved event
        if (eventName === 'inquiry.completed' || eventName === 'inquiry.approved') {
            // Get the actual inquiry data from the nested payload
            const inquiryData = event.data.attributes.payload.data;
            const inquiryStatus = inquiryData.attributes?.status;
            
            console.log('📦 Full inquiry data:', JSON.stringify(inquiryData, null, 2));
            console.log('📝 Inquiry Status:', inquiryStatus);
            
            // Check for reference ID in the included account data
            let userId = null;
            
            // First, try to get it from the inquiry attributes
            userId = inquiryData.attributes?.['reference-id'] || 
                     inquiryData.attributes?.referenceId;
            
            // If not found, check the included accounts array
            if (!userId && event.data.attributes.payload.included) {
                const accounts = event.data.attributes.payload.included.filter(item => item.type === 'account');
                if (accounts.length > 0) {
                    userId = accounts[0].attributes?.referenceId;
                }
            }
            
            console.log('👤 User ID (reference-id):', userId);
            console.log('👤 User ID type:', typeof userId);

            if (!userId) {
                console.error('❌ No reference ID (user ID) found in inquiry data');
                console.error('Available data keys:', Object.keys(inquiryData || {}));
                console.error('Available attribute keys:', Object.keys(inquiryData.attributes || {}));
                return res.status(400).json({ error: 'No user reference ID' });
            }

            // Trim whitespace just in case
            userId = userId.toString().trim();
            console.log('🔍 Searching for user with ID:', userId);
            console.log('🔍 User ID length:', userId.length);

            // Find the user
            const user = await User.findById(userId);
            if (!user) {
                console.error('❌ User not found with ID:', userId);
                return res.status(404).json({ error: 'User not found' });
            }

            console.log('✅ Found user:', user.email);
            console.log('📊 Current user status - verified:', user.verified, ', aadhaarVerified:', user.aadhaarVerified);

            // Update verification status based on inquiry status
            if (inquiryStatus === 'approved' || inquiryStatus === 'completed') {
                console.log('✨ Updating user verification status...');
                
                user.verified = true;
                user.aadhaarVerified = true;
                await user.save();
                
                console.log('✅ User verification status updated in database');
                console.log('📊 New user status - verified:', user.verified, ', aadhaarVerified:', user.aadhaarVerified);

                // Recalculate trust score
                console.log('🔢 Recalculating trust score...');
                const trustScoreResult = await updateUserTrustScore(user._id);
                
                console.log('✅ Trust score updated:', trustScoreResult);
                console.log('🎉 Government ID verification completed for:', user.email);
                console.log('========================================\n');
            } else if (inquiryStatus === 'failed' || inquiryStatus === 'declined') {
                console.log('❌ Verification failed for user:', user.email, '- Status:', inquiryStatus);
                console.log('========================================\n');
            } else {
                console.log('⚠️ Unknown inquiry status:', inquiryStatus);
                console.log('========================================\n');
            }

            // Send success response to Persona
            return res.status(200).json({ received: true, status: 'processed' });
        }

        // For other event types, just acknowledge
        console.log('ℹ️ Received event type:', eventName, '(not handled)');
        console.log('========================================\n');
        res.status(200).json({ received: true, status: 'ignored' });

    } catch (error) {
        console.error('❌ Webhook processing error:', error);
        console.error('Error stack:', error.stack);
        console.log('========================================\n');
        res.status(500).json({ error: 'Webhook processing failed', message: error.message });
    }
});

/**
 * Get Persona Template ID
 * This endpoint provides the frontend with the Persona template ID
 */
router.get('/persona-config', isAuthenticated, (req, res) => {
    res.json({
        templateId: process.env.PERSONA_TEMPLATE_ID,
        environmentId: process.env.PERSONA_ENVIRONMENT_ID
    });
});

/**
 * Debug endpoint - Check user verification status
 * This helps debug if the database was updated correctly
 */
router.get('/debug/status', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.json({
            userId: user._id,
            userIdString: user._id.toString(),
            email: user.email,
            verified: user.verified,
            aadhaarVerified: user.aadhaarVerified,
            linkedinVerified: user.linkedinVerified,
            emailVerified: user.emailVerified,
            trustScore: user.trustScore,
            profileCompletionPercentage: user.profileCompletionPercentage,
            createdAt: user.createdAt
        });
    } catch (error) {
        console.error('Error fetching user status:', error);
        res.status(500).json({ error: 'Failed to fetch user status' });
    }
});

/**
 * Test webhook endpoint - For debugging webhook payload structure
 * Remove this in production
 */
router.post('/webhook/test', express.json(), async (req, res) => {
    console.log('\n========================================');
    console.log('🧪 TEST WEBHOOK RECEIVED');
    console.log('========================================');
    console.log('Headers:', JSON.stringify(req.headers, null, 2));
    console.log('Body:', JSON.stringify(req.body, null, 2));
    
    try {
        // Extract user ID from the test payload
        const userId = req.body.userId || req.body.data?.attributes?.['reference-id'];
        
        if (!userId) {
            console.error('❌ No userId provided in test webhook');
            return res.json({ 
                received: true, 
                error: 'No userId provided. Send { "userId": "your-user-id" }' 
            });
        }
        
        console.log('🔍 Looking for user:', userId);
        
        const user = await User.findById(userId);
        
        if (!user) {
            console.error('❌ User not found:', userId);
            return res.json({ 
                received: true, 
                error: 'User not found',
                userId: userId
            });
        }
        
        console.log('✅ Found user:', user.email);
        console.log('📊 Current status - verified:', user.verified, ', aadhaarVerified:', user.aadhaarVerified);
        
        // Update user
        user.verified = true;
        user.aadhaarVerified = true;
        await user.save();
        
        console.log('✅ User updated successfully');
        console.log('📊 New status - verified:', user.verified, ', aadhaarVerified:', user.aadhaarVerified);
        
        // Update trust score
        const trustScoreResult = await updateUserTrustScore(user._id);
        console.log('📊 Trust score updated:', trustScoreResult);
        
        console.log('========================================\n');
        
        res.json({ 
            received: true, 
            message: 'Test webhook processed successfully',
            user: {
                email: user.email,
                verified: user.verified,
                aadhaarVerified: user.aadhaarVerified,
                trustScore: user.trustScore
            }
        });
    } catch (error) {
        console.error('❌ Error processing test webhook:', error);
        console.log('========================================\n');
        res.json({ 
            received: true, 
            error: error.message 
        });
    }
});

module.exports = router;
