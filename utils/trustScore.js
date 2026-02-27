/**
 * Trust Score Calculation Utility
 * Calculates user trust score based on profile completion and verification status
 */

const User = require('../models/user');

/**
 * Calculate profile completion percentage based on filled fields
 * 
 * SCORING BREAKDOWN:
 * - Basic Profile: 7 fields (Username, Email, Age, Gender, Location, Bio, Profile Picture)
 * - Travel DNA: 4 fields (Motives, Pace, Logistics, Solo Style) - CRITICAL for matching
 * - Travel Preferences: 3 fields (Budget, Travel Type, Destinations) - Legacy, less important
 * 
 * Total: 14 fields = 100% completion
 * Each field contributes: ~7.14% to overall completion
 * 
 * @param {Object} user - User object from database
 * @returns {number} Profile completion percentage (0-100)
 */
function calculateProfileCompletion(user) {
  // Core profile fields (7 fields)
  const requiredFields = [
    'username',
    'email',
    'age',
    'gender',
    'location',
    'bio',
    'profilePic'
  ];

  // Legacy travel preferences (3 fields - reduced from 5)
  const travelPreferenceFields = [
    'budgetPreference',
    'travelType', 
    'preferredDestinations'
  ];

  // Travel DNA fields (4 fields - MOST IMPORTANT)
  const travelDNAFields = [
    'motives',
    'pace',
    'logistics',
    'soloStyle'
  ];

  let completedFields = 0;
  let totalFields = requiredFields.length + travelPreferenceFields.length + travelDNAFields.length;

  // Check basic profile fields (7 fields)
  requiredFields.forEach(field => {
    if (field === 'profilePic') {
      // Check if user has uploaded a custom profile picture (not default)
      if (user[field] && !user[field].includes('placehold.co')) {
        completedFields++;
      }
    } else if (user[field] && user[field].toString().trim() !== '') {
      completedFields++;
    }
  });

  // Check travel preferences (3 fields - legacy, less weighted)
  if (user.travelPreferences) {
    travelPreferenceFields.forEach(field => {
      if (field === 'preferredDestinations') {
        if (user.travelPreferences[field] && 
            Array.isArray(user.travelPreferences[field]) && 
            user.travelPreferences[field].length > 0) {
          completedFields++;
        }
      } else if (user.travelPreferences[field] && 
                 user.travelPreferences[field].toString().trim() !== '') {
        completedFields++;
      }
    });
  }

  // Check Travel DNA (4 fields - CRITICAL for matching)
  if (user.travelDNA) {
    // Motives (can have 1-2)
    if (user.travelDNA.motives && Array.isArray(user.travelDNA.motives) && user.travelDNA.motives.length > 0) {
      completedFields++;
    }
    // Pace
    if (user.travelDNA.pace && user.travelDNA.pace.trim() !== '') {
      completedFields++;
    }
    // Logistics
    if (user.travelDNA.logistics && user.travelDNA.logistics.trim() !== '') {
      completedFields++;
    }
    // Solo Style
    if (user.travelDNA.soloStyle && user.travelDNA.soloStyle.trim() !== '') {
      completedFields++;
    }
  }

  return Math.round((completedFields / totalFields) * 100);
}

/**
 * Calculate trust score based on profile completion and verification status
 * 
 * TRUST SCORE BREAKDOWN (Total: 100 points)
 * ===============================================
 * 
 * 1. PROFILE COMPLETION (50 points - 50% weight)
 *    - Profile completion percentage × 0.5
 *    - Example: 80% completion = 40 points
 * 
 * 2. VERIFICATIONS (40 points total)
 *    - Email Verified: +10 points
 *    - Government ID (Aadhaar): +15 points (most important)
 *    - LinkedIn Connected: +10 points
 *    - General Verification: +5 points
 * 
 * 3. ACCOUNT AGE (5 points)
 *    - 1 month old: +2 points
 *    - 3 months old: +3 additional points
 * 
 * 4. REVIEWS (5 points)
 *    - Average 4+ stars: +5 points
 *    - Average 3+ stars: +3 points
 * 
 * Maximum possible: 100 points
 * Minimum for matching: 60 points (recommended)
 * 
 * @param {Object} user - User object from database
 * @returns {number} Trust score (0-100)
 */
function calculateTrustScore(user) {
  let trustScore = 0;

  // 1. Base score from profile completion (50% weight = 50 points max)
  const profileCompletion = calculateProfileCompletion(user);
  trustScore += (profileCompletion * 0.5);

  // 2. Verification bonuses (40 points total)
  if (user.emailVerified) trustScore += 10;      // Email verification
  if (user.aadhaarVerified) trustScore += 15;    // Government ID (most important)
  if (user.linkedinVerified) trustScore += 10;   // LinkedIn verification
  if (user.verified) trustScore += 5;            // General verification flag

  // 3. Account age bonus (5 points max)
  if (user.createdAt) {
    const accountAgeInDays = (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    if (accountAgeInDays > 30) trustScore += 2;  // 1 month old account
    if (accountAgeInDays > 90) trustScore += 3;  // 3 months old account
  }

  // 4. Reviews bonus (5 points max)
  if (user.reviews && user.reviews.length > 0) {
    const avgRating = user.reviews.reduce((sum, review) => sum + review.rating, 0) / user.reviews.length;
    if (avgRating >= 4) trustScore += 5;
    else if (avgRating >= 3) trustScore += 3;
  }

  // Cap at 100
  return Math.min(100, Math.round(trustScore));
}

/**
 * Get trust score level and description
 * @param {number} trustScore - Trust score (0-100)
 * @returns {Object} Trust level info
 */
function getTrustLevel(trustScore) {
  if (trustScore >= 80) {
    return {
      level: 'Highly Trusted',
      color: 'green',
      description: 'Verified profile with complete information'
    };
  } else if (trustScore >= 60) {
    return {
      level: 'Trusted',
      color: 'blue',
      description: 'Good profile with most information filled'
    };
  } else if (trustScore >= 40) {
    return {
      level: 'Moderate',
      color: 'yellow',
      description: 'Profile needs more information for better trust'
    };
  } else {
    return {
      level: 'New User',
      color: 'red',
      description: 'Complete your profile to build trust'
    };
  }
}

/**
 * Get missing profile fields for completion
 * Priority: Travel DNA > Basic Info > Travel Preferences
 * @param {Object} user - User object from database
 * @returns {Array} Array of missing field names (prioritized)
 */
function getMissingProfileFields(user) {
  const missingFields = [];
  
  const fieldChecks = {
    // Basic profile fields (7)
    'Age': !user.age,
    'Gender': !user.gender,
    'Location': !user.location,
    'Bio': !user.bio || user.bio.trim() === '',
    'Profile Picture': !user.profilePic || user.profilePic.includes('placehold.co'),
    
    // Travel DNA fields (4) - CRITICAL
    '🧬 Travel Motives': !user.travelDNA?.motives || user.travelDNA.motives.length === 0,
    '🧬 Travel Pace': !user.travelDNA?.pace,
    '🧬 Travel Logistics': !user.travelDNA?.logistics,
    '🧬 Solo Travel Style': !user.travelDNA?.soloStyle,
    
    // Travel preferences (3) - Legacy
    'Budget Preference': !user.travelPreferences?.budgetPreference,
    'Travel Type': !user.travelPreferences?.travelType,
    'Preferred Destinations': !user.travelPreferences?.preferredDestinations || 
                             user.travelPreferences.preferredDestinations.length === 0
  };

  Object.entries(fieldChecks).forEach(([fieldName, isMissing]) => {
    if (isMissing) {
      missingFields.push(fieldName);
    }
  });

  return missingFields;
}

/**
 * Update user's trust score in database
 * @param {string|ObjectId} userId - User ID
 * @returns {Promise<Object>} Updated user object with new trust score
 */
async function updateUserTrustScore(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Calculate new scores
    const profileCompletion = calculateProfileCompletion(user);
    const trustScore = calculateTrustScore(user);

    // Update user document
    user.profileCompletionPercentage = profileCompletion;
    user.trustScore = trustScore;
    await user.save();

    return {
      trustScore,
      profileCompletion,
      trustLevel: getTrustLevel(trustScore)
    };
  } catch (error) {
    console.error('Error updating trust score:', error);
    throw error;
  }
}

module.exports = {
  calculateProfileCompletion,
  calculateTrustScore,
  getTrustLevel,
  getMissingProfileFields,
  updateUserTrustScore
};
