const express = require("express");
const http = require('http');
const app = express();
const server = http.createServer(app);
const connectDB = require("./init");
const path = require("path");
const ejsMate = require("ejs-mate");
const expressLayouts = require("express-ejs-layouts");
const methodOverride = require('method-override'); // 1. Import method-override
const session = require('express-session');
const flash = require('connect-flash');
const passport = require('passport');
const User = require('./models/user');

// Error handling imports
const ExpressError = require('./utils/ExpressError');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

// Authentication imports
require('./config/passport');
const { addUserToLocals } = require('./middleware/auth');

// Socket.IO setup
const { initializeSocket } = require('./socket/socketHandler');
const io = initializeSocket(server);

require("dotenv").config();

// --- View Engine Setup ---
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "/public")));
app.use(expressLayouts);
app.set("layout", "./layouts/boilerplate");

// --- Middleware ---
app.use(express.urlencoded({ extended: true }));

// Apply JSON middleware to all routes EXCEPT the Persona webhook
// The webhook needs raw body for signature verification
app.use((req, res, next) => {
    if (req.path === '/verify/webhook') {
        // Use raw body parser for Persona webhook
        express.raw({ type: 'application/json' })(req, res, next);
    } else {
        express.json()(req, res, next);
    }
});

app.use(methodOverride('_method')); // 2. Use method-override. It looks for _method in the query string.

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: process.env.NODE_ENV === 'production', // Use secure cookies in production
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
}));

// Flash messages
app.use(flash());

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Add user data to locals for all routes
app.use(addUserToLocals);

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// --- Routes ---
const postRoutes = require('./collection/posts'); // 3. Import the new post routes
const authRoutes = require('./collection/auth'); // Import authentication routes
const buddyFinderRoutes = require('./collection/buddyFinder');
const chatRoutes = require('./collection/chat'); // Import chat routes
const verifyRoutes = require('./collection/verify'); // Import verification routes
const tripRoutes = require('./collection/trips'); // Import trip routes

app.use('/feeds', postRoutes); // 4. Tell Express to use the post routes for any URL starting with /feeds
app.use('/auth', authRoutes); // Authentication routes
app.use('/buddy-finder', buddyFinderRoutes);
app.use('/api/chat', chatRoutes); // Chat API routes
app.use('/verify', verifyRoutes); // Verification routes
app.use('/trips', tripRoutes); // Trip routes

// --- Your Existing Page Routes ---
const { isAuthenticated, isNotAuthenticated, isVerified } = require('./middleware/auth');

app.get("/home", isAuthenticated, async (req, res, next) => {
  try {
    const suggestedUsers = await User.find({ _id: { $ne: req.user._id } })
      .select('username age location profilePic travelPreferences travelStyle')
      .limit(6)
      .lean();
    res.render("home.ejs", { show_nav_Footer: true, suggestedUsers });
  } catch (err) {
    next(err);
  }
});

app.get("/auth", isNotAuthenticated, (req, res) => {
  res.render("auth.ejs", { 
    show_nav_Footer: false,
    error: req.flash('error'),
    success: req.flash('success')
  });
});

app.get("/", (req, res) => {
  res.render("main.ejs", { show_nav_Footer: true });
});

app.get("/chats", isAuthenticated, async (req, res, next) => {
  try {
    // Debug logging
    console.log('Chat route - User authenticated:', req.isAuthenticated());
    console.log('Chat route - User ID:', req.user?._id);
    console.log('Chat route - User object:', req.user ? { 
      _id: req.user._id, 
      username: req.user.username,
      email: req.user.email 
    } : 'undefined');
    
    if (!req.user || !req.user._id) {
      console.error('❌ Chat route: User object missing or incomplete!');
      req.flash('error', 'Session error. Please log in again.');
      return res.redirect('/auth');
    }
    
    res.render("chat.ejs", { 
      show_nav_Footer: true,
      user: {
        _id: req.user._id.toString(),
        username: req.user.username,
        email: req.user.email,
        profilePic: req.user.profilePic
      }
    });
  } catch (err) {
    console.error('Error in /chats route:', err);
    next(err);
  }
});


// --- Error Handling Middleware ---
// 404 handler - must be after all routes
app.use(notFound);

// Global error handler - must be last
app.use(errorHandler);

// --- Server and DB Connection ---
const PORT = process.env.PORT || 3000;
// It's best practice to start the server only after the database is connected.
connectDB().then(() => {
    server.listen(PORT, () => {
        console.log(`🚀 Server is running on port ${PORT}`);
        console.log(`💬 Socket.IO server initialized`);
    });
});

