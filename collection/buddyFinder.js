const express = require('express');
const router = express.Router();
const User = require('../models/user'); 
const { isAuthenticated } = require('../middleware/auth'); 
const { calculateCompatibility, findCompatibleUsers, getTravelDNASummary } = require('../utils/travelMatcher');

// GET /buddy-finder - The main route to find and display matched buddies
router.get('/', isAuthenticated, async (req, res) => {
    try {
        // 1. Get the currently logged-in user
        const currentUser = await User.findById(req.user._id);
        
        // Check if user has completed Travel DNA (Layer 1)
        if (!currentUser.travelDNA || !currentUser.travelDNA.pace || !currentUser.travelDNA.soloStyle) {
            req.flash('error', 'Please complete your Travel DNA to find compatible buddies!');
            return res.redirect('/auth/profile/edit');
        }

        // 2. Get all other users from the database
        const potentialBuddies = await User.find({ _id: { $ne: currentUser._id } });

        // 3. Use the new Travel DNA matching algorithm
        const matchedBuddies = findCompatibleUsers(currentUser, potentialBuddies, 40); // Min score: 40

        // 4. Format for display
        const buddies = matchedBuddies.map(match => ({   
            ...match.user.toObject(),
            compatibilityScore: match.compatibility.score,
            compatibilityMessage: match.compatibility.recommendation,
            travelDNASummary: getTravelDNASummary(match.user)
        }));

        res.render('buddyFinder', {
            buddies: buddies,
            currentUserDNA: getTravelDNASummary(currentUser),
            show_nav_Footer: true
        });

    } catch (error) {
        console.error("Matching Algorithm Error:", error);
        req.flash('error', 'Something went wrong while finding matches.');
        res.redirect('/home');
    }
});

module.exports = router;
