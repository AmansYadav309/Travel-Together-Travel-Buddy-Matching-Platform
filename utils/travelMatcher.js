/**
 * Travel DNA Compatibility Matching Algorithm
 * 
 * This module calculates compatibility scores between users based on their
 * Layer 1: Permanent Profile (Travel DNA)
 * 
 * The algorithm considers:
 * - Motives alignment (what drives their travel)
 * - Pace compatibility (planning style)
 * - Logistics compatibility (accommodation preferences)
 * - Solo Style compatibility (social preferences)
 */

/**
 * Calculate compatibility score between two users based on Travel DNA
 * @param {Object} user1 - First user object with travelDNA
 * @param {Object} user2 - Second user object with travelDNA
 * @returns {Object} - { score: 0-100, breakdown: {}, recommendation: String }
 */
function calculateCompatibility(user1, user2) {
  // Check if both users have Travel DNA
  if (!user1.travelDNA || !user2.travelDNA) {
    return {
      score: 0,
      breakdown: {},
      recommendation: 'Incomplete profile',
      compatible: false
    };
  }

  const scores = {
    motives: 0,
    pace: 0,
    logistics: 0,
    soloStyle: 0
  };

  const weights = {
    motives: 0.30,      // 30% - What drives travel
    pace: 0.35,         // 35% - Most important for compatibility
    logistics: 0.20,    // 20% - Can be flexible
    soloStyle: 0.15     // 15% - Important but not critical
  };

  // 1. MOTIVES MATCHING (0-100)
  // Users can have 1-2 motives. Check for overlap.
  const motives1 = user1.travelDNA.motives || [];
  const motives2 = user2.travelDNA.motives || [];
  
  if (motives1.length > 0 && motives2.length > 0) {
    const overlap = motives1.filter(m => motives2.includes(m)).length;
    const maxPossibleOverlap = Math.min(motives1.length, motives2.length);
    scores.motives = (overlap / maxPossibleOverlap) * 100;
  }

  // 2. PACE MATCHING (0-100)
  // This is CRITICAL - incompatible paces = disaster
  const pace1 = user1.travelDNA.pace;
  const pace2 = user2.travelDNA.pace;
  
  if (pace1 && pace2) {
    if (pace1 === pace2) {
      scores.pace = 100; // Perfect match
    } else {
      // Define incompatible pairs
      const incompatiblePairs = [
        ['Itinerary Packer', 'Spontaneous Wanderer']  // These will drive each other crazy
      ];
      
      const isIncompatible = incompatiblePairs.some(pair => 
        (pair.includes(pace1) && pair.includes(pace2))
      );
      
      if (isIncompatible) {
        scores.pace = 0; // Incompatible
      } else {
        scores.pace = 50; // Neutral - might work with compromise
      }
    }
  }

  // 3. LOGISTICS MATCHING (0-100)
  // Less critical - people can compromise on accommodation
  const logistics1 = user1.travelDNA.logistics;
  const logistics2 = user2.travelDNA.logistics;
  
  if (logistics1 && logistics2) {
    if (logistics1 === logistics2) {
      scores.logistics = 100;
    } else if (logistics1 === 'Mixed (Depends on Trip)' || logistics2 === 'Mixed (Depends on Trip)') {
      scores.logistics = 75; // Flexible person can adapt
    } else {
      // Check for extreme mismatch (Backpacker vs Luxury)
      if ((logistics1 === 'Backpacker (Hostels)' && logistics2 === 'Luxury Traveler') ||
          (logistics1 === 'Luxury Traveler' && logistics2 === 'Backpacker (Hostels)')) {
        scores.logistics = 25;
      } else {
        scores.logistics = 50; // Some compromise possible
      }
    }
  }

  // 4. SOLO STYLE MATCHING (0-100)
  // Important for social expectations
  const solo1 = user1.travelDNA.soloStyle;
  const solo2 = user2.travelDNA.soloStyle;
  
  if (solo1 && solo2) {
    if (solo1 === solo2) {
      scores.soloStyle = 100;
    } else {
      // Define compatibility matrix
      const compatibilityMatrix = {
        'Independent Introvert': {
          'Independent Introvert': 100,
          'Extroverted Connector': 30,
          'Purpose-Driven Loner': 70,
          'Hesitant First-Timer': 40
        },
        'Extroverted Connector': {
          'Independent Introvert': 30,
          'Extroverted Connector': 100,
          'Purpose-Driven Loner': 40,
          'Hesitant First-Timer': 80
        },
        'Purpose-Driven Loner': {
          'Independent Introvert': 70,
          'Extroverted Connector': 40,
          'Purpose-Driven Loner': 100,
          'Hesitant First-Timer': 50
        },
        'Hesitant First-Timer': {
          'Independent Introvert': 40,
          'Extroverted Connector': 80,
          'Purpose-Driven Loner': 50,
          'Hesitant First-Timer': 90
        }
      };
      
      scores.soloStyle = compatibilityMatrix[solo1]?.[solo2] || 50;
    }
  }

  // Calculate weighted total score
  const totalScore = Math.round(
    scores.motives * weights.motives +
    scores.pace * weights.pace +
    scores.logistics * weights.logistics +
    scores.soloStyle * weights.soloStyle
  );

  // Generate recommendation
  let recommendation = '';
  let compatible = true;

  if (totalScore >= 80) {
    recommendation = '🌟 Excellent Match! You two would make great travel companions!';
    compatible = true;
  } else if (totalScore >= 60) {
    recommendation = '✅ Good Match! You share similar travel styles with room for growth.';
    compatible = true;
  } else if (totalScore >= 40) {
    recommendation = '⚠️ Moderate Match. Great for short trips, but long-term travel might be challenging.';
    compatible = true;
  } else if (totalScore >= 20) {
    recommendation = '⚠️ Low Compatibility. Consider connecting for specific activities only.';
    compatible = false;
  } else {
    recommendation = '❌ Poor Match. Your travel styles are quite different - you might drive each other crazy!';
    compatible = false;
  }

  // Add specific warnings
  if (scores.pace < 20) {
    recommendation += ' Your planning styles are incompatible.';
  }

  return {
    score: totalScore,
    breakdown: scores,
    recommendation,
    compatible
  };
}

/**
 * Find compatible users for a given user
 * @param {Object} user - The user to find matches for
 * @param {Array} candidates - Array of potential match users
 * @param {Number} minScore - Minimum compatibility score (default: 60)
 * @returns {Array} - Sorted array of matches with scores
 */
function findCompatibleUsers(user, candidates, minScore = 60) {
  const matches = candidates
    .filter(candidate => String(candidate._id) !== String(user._id))
    .map(candidate => {
      const compatibility = calculateCompatibility(user, candidate);
      return {
        user: candidate,
        compatibility
      };
    })
    .filter(match => match.compatibility.score >= minScore)
    .sort((a, b) => b.compatibility.score - a.compatibility.score);

  return matches;
}

/**
 * Get travel DNA summary for display
 * @param {Object} user - User object
 * @returns {String} - Human-readable summary
 */
function getTravelDNASummary(user) {
  if (!user.travelDNA) return 'Profile incomplete';

  const parts = [];
  
  if (user.travelDNA.motives && user.travelDNA.motives.length > 0) {
    parts.push(user.travelDNA.motives.join(' & '));
  }
  
  if (user.travelDNA.pace) {
    parts.push(user.travelDNA.pace);
  }
  
  if (user.travelDNA.soloStyle) {
    parts.push(user.travelDNA.soloStyle);
  }

  return parts.length > 0 ? parts.join(' • ') : 'Profile incomplete';
}

module.exports = {
  calculateCompatibility,
  findCompatibleUsers,
  getTravelDNASummary
};
