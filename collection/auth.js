const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/user');
const Trip = require('../models/trip');
const ExpressError = require('../utils/ExpressError');
const catchAsync = require('../utils/catchAsync');
const upload = require('../middleware/upload');
const { isAuthenticated, isNotAuthenticated, addUserToLocals } = require('../middleware/auth');
const { validateRequired, validateEmail, validatePassword, sanitizeString } = require('../utils/validation');
const { calculateTrustScore, calculateProfileCompletion, getMissingProfileFields } = require('../utils/trustScore');
const { generateVerificationToken, sendVerificationEmail, sendWelcomeEmail } = require('../utils/emailService');

// Apply user data to locals for all auth routes
router.use(addUserToLocals);

// GET /auth - Show login/register page
router.get('/', isNotAuthenticated, (req, res) => {
  res.render('auth', { 
    show_nav_Footer: false,
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// GET /auth/welcome - Welcome page for new users with profile completion popup
router.get('/welcome', isAuthenticated, catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  // Calculate current trust score and missing fields
  const trustScore = calculateTrustScore(user);
  const profileCompletion = calculateProfileCompletion(user);
  const missingFields = getMissingProfileFields(user);
  
  // Update user's scores
  user.trustScore = trustScore;
  user.profileCompletionPercentage = profileCompletion;
  await user.save();
  
  res.render('welcome', {
    show_nav_Footer: true,
    user: user,
    trustScore: trustScore,
    profileCompletion: profileCompletion,
    missingFields: missingFields,
    showPopup: true,
    error: req.flash('error'),
    success: req.flash('success')
  });
}));

// POST /auth/register - Handle user registration
router.post('/register', isNotAuthenticated, catchAsync(async (req, res, next) => {
  // Your existing registration code is fine...
  const { username, email, password, confirmPassword } = req.body;
  
  validateRequired(req.body, ['username', 'email', 'password', 'confirmPassword']);
  validateEmail(email);
  validatePassword(password, 6);
  
  if (password !== confirmPassword) {
    throw new ExpressError('Passwords do not match', 400);
  }
  
  const existingUser = await User.findOne({
    $or: [{ email: email }, { username: username }]
  });
  
  if (existingUser) {
    if (existingUser.email === email) {
      throw new ExpressError('Email already registered', 400);
    } else {
      throw new ExpressError('Username already taken', 400);
    }
  }
  
  const user = new User({
    username: username ? sanitizeString(username) : email.split('@')[0],
    email: email.toLowerCase(),
  });

  // Use passport-local-mongoose's register method
  const registeredUser = await User.register(user, password);
  
  // Generate email verification token
  const verificationToken = generateVerificationToken();
  registeredUser.emailVerificationToken = verificationToken;
  registeredUser.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  
  // Calculate initial trust score
  registeredUser.trustScore = calculateTrustScore(registeredUser);
  registeredUser.profileCompletionPercentage = calculateProfileCompletion(registeredUser);
  await registeredUser.save();
  
  // Send verification email
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    await sendVerificationEmail(registeredUser, verificationToken, baseUrl);
    console.log('✅ Verification email sent to:', registeredUser.email);
  } catch (emailError) {
    console.error('❌ Failed to send verification email:', emailError);
    // Don't fail registration if email fails
  }
  
  req.login(registeredUser, (err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', `Welcome, ${registeredUser.username}! Please check your email to verify your account.`);
    // Redirect to welcome page with profile completion popup
    res.redirect('/auth/welcome');
  });
}));

// POST /auth/login - Handle user login
router.post('/login', isNotAuthenticated, (req, res, next) => {
    console.log('Login attempt for:', req.body.email);
    
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            console.error('Authentication error:', err);
            req.flash('error', 'An error occurred during login');
            return res.redirect('/auth');
        }
        
        if (!user) {
            console.log('Authentication failed:', info);
            req.flash('error', info.message || 'Invalid email or password');
            return res.redirect('/auth');
        }
        
        req.logIn(user, async (err) => {
            if (err) {
                console.error('Login error:', err);
                req.flash('error', 'Login failed');
                return res.redirect('/auth');
            }
            
            // Check if profile completion is needed
            const trustScore = calculateTrustScore(user);
            const profileCompletion = calculateProfileCompletion(user);
            
            // If trust score is low (< 60), redirect to welcome page with popup
            if (trustScore < 60) {
                req.flash('success', `Welcome back, ${user.username}!`);
                console.log('Login successful for:', user.username, '(', user.email, ') - Redirecting to complete profile');
                return res.redirect('/auth/welcome');
            }
            
            const returnTo = req.session.returnTo || '/home';
            delete req.session.returnTo;
            req.flash('success', `Welcome back, ${user.username}!`);
            console.log('Login successful for:', user.username, '(', user.email, ')');
            res.redirect(returnTo);
        });
    })(req, res, next);
});

// POST /auth/logout - Handle user logout
router.post('/logout', isAuthenticated, (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', 'You have been logged out successfully');
    res.redirect('/');
  });
});


// --- ✅ CORRECTED ROUTE ORDER ---

// GET /auth/profile - Show current user's profile (self)
router.get('/profile', isAuthenticated, catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  // Get user's trips
  const userTrips = await Trip.find({ creator: req.user._id }).sort({ createdAt: -1 });
  
  // Update trust score if needed
  const trustScore = calculateTrustScore(user);
  const profileCompletion = calculateProfileCompletion(user);
  
  if (user.trustScore !== trustScore || user.profileCompletionPercentage !== profileCompletion) {
    user.trustScore = trustScore;
    user.profileCompletionPercentage = profileCompletion;
    await user.save();
  }
  
  res.render('profile', {
    user: user,
    userTrips: userTrips,
    isSelf: true,
    show_nav_Footer: true
  });
}));

// GET /auth/profile/edit - Edit current user's profile
// This specific route is now BEFORE the dynamic :id route
router.get('/profile/edit', isAuthenticated, (req, res) => {
  res.render('profile-edit', {
    user: req.user,
    show_nav_Footer: true,
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// GET /auth/profile/:id - View another user's profile by id
// This dynamic route is now AFTER the more specific /edit route
router.get('/profile/:id', isAuthenticated, catchAsync(async (req, res) => {
  const { id } = req.params;
  const viewedUser = await User.findById(id);
  if (!viewedUser) {
    throw new ExpressError('User not found', 404);
  }
  
  // Update trust score for the viewed user if needed
  const trustScore = calculateTrustScore(viewedUser);
  const profileCompletion = calculateProfileCompletion(viewedUser);
  
  if (viewedUser.trustScore !== trustScore || viewedUser.profileCompletionPercentage !== profileCompletion) {
    viewedUser.trustScore = trustScore;
    viewedUser.profileCompletionPercentage = profileCompletion;
    await viewedUser.save();
  }
  
  const isSelf = req.user && String(req.user._id) === String(viewedUser._id);
  res.render('profile', {
    user: viewedUser,
    isSelf,
    show_nav_Footer: true
  });
}));


// PUT /auth/profile - Update user profile
router.put('/profile', isAuthenticated, upload.single('profilePic'), catchAsync(async (req, res) => {
  const { username, email, age, location, gender, bio, travelPreferences, travelDNA } = req.body;
  
  const user = await User.findById(req.user._id);
  
  // --- ✅ CORRECTED LOGIC ---
  // Update basic fields
  if (username) user.username = sanitizeString(username);
  if (email) {
    validateEmail(email);
    user.email = email.toLowerCase();
  }
  if (age) user.age = Number(age);
  if (location) user.location = sanitizeString(location);
  if (gender) user.gender = gender;
  if (bio !== undefined) user.bio = bio;
  if (req.file) {
    user.profilePic = req.file.path;
  }

  // Update Travel DNA (Layer 1: Permanent Profile)
  if (travelDNA) {
    if (!user.travelDNA) {
      user.travelDNA = {};
    }
    
    // Handle motives as array (can select 1-2)
    if (travelDNA.motives) {
      // If single value, convert to array
      user.travelDNA.motives = Array.isArray(travelDNA.motives) 
        ? travelDNA.motives.filter(Boolean).slice(0, 2)  // Max 2 motives
        : [travelDNA.motives].filter(Boolean);
    }
    
    if (travelDNA.pace) user.travelDNA.pace = travelDNA.pace;
    if (travelDNA.logistics) user.travelDNA.logistics = travelDNA.logistics;
    if (travelDNA.soloStyle) user.travelDNA.soloStyle = travelDNA.soloStyle;
  }

  // Intelligently update travel preferences, ignoring empty values (legacy)
  if (travelPreferences) {
    for (const key in travelPreferences) {
      // Only update if the submitted value is not an empty string
      if (travelPreferences[key]) {
        if (!user.travelPreferences) {
          user.travelPreferences = {};
        }
        // Handle preferredDestinations array separately
        if (key === 'preferredDestinations') {
          user.travelPreferences.preferredDestinations = travelPreferences[key].split(',').map(s => s.trim()).filter(Boolean);
        } else {
          user.travelPreferences[key] = travelPreferences[key];
        }
      }
    }
  }
  
  // Recalculate trust score after profile update
  user.trustScore = calculateTrustScore(user);
  user.profileCompletionPercentage = calculateProfileCompletion(user);
  
  await user.save();
  
  req.flash('success', 'Profile updated successfully! Your trust score has been updated.');
  res.redirect('/auth/profile');
}));

// GET /auth/change-password - Show change password form
router.get('/change-password', isAuthenticated, (req, res) => {
  res.render('change-password', {
    show_nav_Footer: true,
    error: req.flash('error'),
    success: req.flash('success')
  });
});

// POST /auth/change-password - Handle password change
router.post('/change-password', isAuthenticated, catchAsync(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  
  validateRequired(req.body, ['currentPassword', 'newPassword', 'confirmPassword']);
  
  const user = await User.findById(req.user._id);

  // Use passport-local-mongoose's changePassword method
  await user.changePassword(currentPassword, newPassword);
  
  req.flash('success', 'Password changed successfully');
  res.redirect('/auth/profile');
}));

// ==================== EMAIL VERIFICATION ROUTES ====================

// GET /auth/verify-email/:token - Verify email with token
router.get('/verify-email/:token', catchAsync(async (req, res) => {
  const { token } = req.params;
  
  // Find user with this verification token that hasn't expired
  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: Date.now() }
  });
  
  if (!user) {
    req.flash('error', 'Email verification link is invalid or has expired. Please request a new verification email.');
    return res.redirect('/home');
  }
  
  // Mark email as verified
  user.emailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  
  // Update trust score
  user.trustScore = calculateTrustScore(user);
  user.profileCompletionPercentage = calculateProfileCompletion(user);
  
  await user.save();
  
  // Send welcome email
  try {
    await sendWelcomeEmail(user);
  } catch (error) {
    console.error('Failed to send welcome email:', error);
  }
  
  req.flash('success', 'Email verified successfully! Welcome to Travel Together! \u2705');
  res.redirect('/home');
}));

// POST /auth/resend-verification - Resend verification email
router.post('/resend-verification', isAuthenticated, catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id);
  
  if (user.emailVerified) {
    req.flash('info', 'Your email is already verified.');
    return res.redirect('/verify');
  }
  
  // Generate new verification token
  const verificationToken = generateVerificationToken();
  user.emailVerificationToken = verificationToken;
  user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
  await user.save();
  
  // Send verification email
  try {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    await sendVerificationEmail(user, verificationToken, baseUrl);
    req.flash('success', `Verification email sent to your inbox. Please check your email.`);
  } catch (error) {
    console.error('Failed to send verification email:', error);
    req.flash('error', 'Failed to send verification email. Please try again later.');
  }
  
  res.redirect('/verify');
}));

// ==================== GOOGLE OAUTH ROUTES ====================

// GET /auth/google - Initiate Google OAuth
router.get('/google', 
  passport.authenticate('google', { 
    scope: ['profile', 'email'] 
  })
);

// GET /auth/google/callback - Handle Google OAuth callback
router.get('/google/callback', 
  passport.authenticate('google', { 
    failureRedirect: '/auth',
    failureFlash: true 
  }),
  (req, res) => {
    // Successful authentication
    console.log('Google OAuth successful for user:', req.user.username, '(', req.user.email, ')');
    req.flash('success', `Welcome, ${req.user.username}! You've successfully signed in with Google.`);
    res.redirect('/home');
  }
);

module.exports = router;


