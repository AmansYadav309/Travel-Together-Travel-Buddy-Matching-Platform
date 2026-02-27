const express = require('express');
const router = express.Router();
const Trip = require('../models/trip');
const User = require('../models/user');
const { isAuthenticated } = require('../middleware/auth');
const { calculateCompatibility, findCompatibleUsers } = require('../utils/travelMatcher');

// GET /trips/create - Show the 3-step trip creation wizard
router.get('/create', isAuthenticated, (req, res) => {
  res.render('trips/create', {
    show_nav_Footer: true,
    step: 1
  });
});

// POST /trips/create - Create a new trip
router.post('/create', isAuthenticated, async (req, res) => {
  try {
    const {
      tripName,
      destination,
      startDate,
      endDate,
      flexibleDates,
      tripDescription,
      budget,
      tripPace,
      tripVisibility
    } = req.body;

    // Validate dates
    if (new Date(startDate) >= new Date(endDate)) {
      req.flash('error', 'End date must be after start date');
      return res.redirect('/trips/create');
    }

    // Create the trip
    const trip = new Trip({
      creator: req.user._id,
      tripName,
      destination,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      flexibleDates: flexibleDates === 'on' || flexibleDates === true,
      tripDescription,
      budget,
      tripPace,
      tripVisibility: tripVisibility || 'Public'
    });

    await trip.save();

    req.flash('success', 'Trip created successfully! Now find your perfect travel buddies.');
    res.redirect(`/trips/${trip._id}/matches`);
  } catch (error) {
    console.error('Error creating trip:', error);
    req.flash('error', 'Failed to create trip. Please try again.');
    res.redirect('/trips/create');
  }
});

// GET /trips/:id/matches - Show matched buddies for this trip
router.get('/:id/matches', isAuthenticated, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id).populate('creator');
    
    if (!trip) {
      req.flash('error', 'Trip not found');
      return res.redirect('/auth/profile');
    }

    // Only the creator can view matches
    if (String(trip.creator._id) !== String(req.user._id)) {
      req.flash('error', 'You can only view matches for your own trips');
      return res.redirect('/auth/profile');
    }

    // Get current user with full data
    const currentUser = await User.findById(req.user._id);

    // Find all potential buddies
    const potentialBuddies = await User.find({ 
      _id: { $ne: currentUser._id }
    });

    // Filter by date overlap if dates are not flexible
    let dateSuitableBuddies = potentialBuddies;
    if (!trip.flexibleDates) {
      // For now, we'll show all users
      // In a real implementation, you'd filter based on their planned trips
      dateSuitableBuddies = potentialBuddies;
    }

    // Use the matching algorithm
    const matchedBuddies = findCompatibleUsers(currentUser, dateSuitableBuddies, 40);

    // Format for display
    const buddies = matchedBuddies.map(match => ({
      ...match.user.toObject(),
      compatibilityScore: match.compatibility.score,
      compatibilityMessage: match.compatibility.recommendation
    }));

    // Generate AI-powered itinerary and recommendations
    const aiItinerary = generateAIItinerary(trip);
    const agencyRecommendations = getAgencyRecommendations(trip.destination);

    res.render('trips/matches', {
      show_nav_Footer: true,
      trip,
      buddies,
      aiItinerary,
      agencyRecommendations
    });
  } catch (error) {
    console.error('Error finding matches:', error);
    req.flash('error', 'Failed to find matches. Please try again.');
    res.redirect('/auth/profile');
  }
});

// POST /trips/:id/invite - Invite a user to join the trip
router.post('/:id/invite', isAuthenticated, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    // Only the creator can send invitations
    if (String(trip.creator) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the trip creator can send invitations' });
    }

    const { userId } = req.body;

    // Check if user is already invited or a participant
    const alreadyInvited = trip.invitations.some(inv => String(inv.user) === userId);
    const alreadyParticipant = trip.participants.some(p => String(p.user) === userId);

    if (alreadyInvited || alreadyParticipant) {
      return res.status(400).json({ success: false, message: 'User already invited or is a participant' });
    }

    // Add invitation
    trip.invitations.push({
      user: userId,
      sentAt: new Date(),
      status: 'pending'
    });

    await trip.save();

    res.json({ success: true, message: 'Invitation sent successfully!' });
  } catch (error) {
    console.error('Error sending invitation:', error);
    res.status(500).json({ success: false, message: 'Failed to send invitation' });
  }
});

// GET /trips/:id - View trip dashboard
router.get('/:id', isAuthenticated, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('creator')
      .populate('participants.user')
      .populate('invitations.user');
    
    if (!trip) {
      req.flash('error', 'Trip not found');
      return res.redirect('/auth/profile');
    }

    // Check if user is creator or participant
    const isCreator = String(trip.creator._id) === String(req.user._id);
    const isParticipant = trip.participants.some(p => String(p.user._id) === String(req.user._id));

    if (!isCreator && !isParticipant && trip.tripVisibility === 'Private') {
      req.flash('error', 'This trip is private');
      return res.redirect('/auth/profile');
    }

    res.render('trips/dashboard', {
      show_nav_Footer: true,
      trip,
      isCreator,
      isParticipant
    });
  } catch (error) {
    console.error('Error viewing trip:', error);
    req.flash('error', 'Failed to load trip details');
    res.redirect('/auth/profile');
  }
});

// Helper function to generate AI itinerary (placeholder)
function generateAIItinerary(trip) {
  return {
    title: `${trip.tripName} - Suggested Itinerary`,
    description: `Based on your ${trip.budget} budget and ${trip.tripPace} pace, here's a suggested plan for ${trip.destination}`,
    days: [
      {
        day: 1,
        title: "Arrival & Exploration",
        activities: [
          "Check into accommodation",
          "Explore the local neighborhood",
          "Try authentic local cuisine",
          "Get oriented with the area"
        ]
      },
      {
        day: 2,
        title: "Main Attractions",
        activities: [
          "Visit top-rated tourist spots",
          "Take guided tours if interested",
          "Photograph iconic landmarks",
          "Evening cultural experience"
        ]
      },
      {
        day: 3,
        title: "Off the Beaten Path",
        activities: [
          "Explore hidden gems",
          "Visit local markets",
          "Meet locals and learn about culture",
          "Try adventure activities"
        ]
      }
    ]
  };
}

// Helper function to get agency recommendations (dummy data)
function getAgencyRecommendations(destination) {
  return [
    {
      name: `${destination} Adventure Tours`,
      description: "Specializing in adventure activities, trekking, and outdoor experiences",
      rating: 4.8,
      services: ["Trekking", "Water Sports", "Adventure Activities"],
      contact: "info@adventuretours.com",
      image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400&h=300&fit=crop"
    },
    {
      name: `${destination} Cultural Walks`,
      description: "Immersive cultural experiences with local guides and authentic interactions",
      rating: 4.9,
      services: ["Walking Tours", "Cultural Experiences", "Food Tours"],
      contact: "hello@culturalwalks.com",
      image: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop"
    },
    {
      name: `${destination} Luxury Escapes`,
      description: "Premium travel experiences with personalized service and comfort",
      rating: 4.7,
      services: ["Luxury Stays", "Private Tours", "Fine Dining"],
      contact: "concierge@luxuryescapes.com",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop"
    },
    {
      name: `${destination} Budget Backpackers`,
      description: "Affordable group tours and hostel experiences for budget travelers",
      rating: 4.5,
      services: ["Budget Tours", "Hostel Bookings", "Group Activities"],
      contact: "info@budgetbackpackers.com",
      image: "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=400&h=300&fit=crop"
    }
  ];
}

module.exports = router;
