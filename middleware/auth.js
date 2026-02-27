const ExpressError = require('../utils/ExpressError');

/**
 * Middleware to check if user is authenticated
 * Redirects to login page if not authenticated
 */
const isAuthenticated = (req, res, next) => {
  if (req.isAuthenticated()) {
    return next();
  }
  
  // Store the original URL to redirect after login
  req.session.returnTo = req.originalUrl;
  
  // If it's an API request, return JSON error
  if (req.accepts('json')) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Authentication required',
        status: 401
      }
    });
  }
  
  // For web requests, redirect to login
  res.redirect('/auth');
};

/**
 * Middleware to check if user is NOT authenticated
 * Redirects to home page if already authenticated
 */
const isNotAuthenticated = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return next();
  }
  
  res.redirect('/home');
};

/**
 * Middleware to check if user is verified
 * Requires user to be authenticated first
 */
const isVerified = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/auth');
  }
  
  if (!req.user.verified) {
    return res.redirect('/verify');
  }
  
  next();
};

/**
 * Middleware to check if user has specific verification status
 */
const hasVerification = (verificationType) => {
  return (req, res, next) => {
    if (!req.isAuthenticated()) {
      return res.redirect('/auth');
    }
    
    if (!req.user[verificationType]) {
      return res.status(403).json({
        success: false,
        error: {
          message: `${verificationType} verification required`,
          status: 403
        }
      });
    }
    
    next();
  };
};

/**
 * Middleware to add user data to locals for EJS templates
 */
const addUserToLocals = (req, res, next) => {
  res.locals.currentUser = req.user;
  res.locals.isAuthenticated = req.isAuthenticated();
  next();
};

module.exports = {
  isAuthenticated,
  isNotAuthenticated,
  isVerified,
  hasVerification,
  addUserToLocals
};
