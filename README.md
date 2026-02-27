# Travel Together - Travel Buddy Matching Platform

A comprehensive social platform that connects solo travelers based on compatibility, preferences, and travel styles. Built with modern web technologies, this platform includes user authentication, profile management, smart buddy matching, real-time chat, and social feeds.

## 🎯 Key Features

### 🔍 Smart Buddy Matching
- **AI-powered Compatibility Algorithm** - Matches travelers based on travel DNA (motives, pace, logistics, solo style)
- **Trust Score System** - Verifies user identities and builds trust through profile completion and verification
- **Real-time Recommendations** - Find compatible travel companions instantly

### 💬 Real-time Communication
- **Secure Chat System** - End-to-end encrypted messaging with Socket.IO
- **Typing Indicators** - See when others are typing
- **Online Status** - Know when your travel buddies are online
- **Ephemeral Messages** - Auto-deleting messages for privacy

### 🌍 Trip Planning & Collaboration   
- **3-Step Trip Wizard** - Easy trip creation process
- **Collaborative Planning** - Invite matched buddies to join your trips
- **AI Itinerary Generation** - Smart travel suggestions based on destination and preferences
- **Trip Visibility Controls** - Public or private trip sharing

### 👤 Advanced User Profiles
- **Travel DNA Profiling** - Deep personality-based travel preferences
- **Multi-factor Verification** - Email, LinkedIn, and Government ID verification
- **Profile Completion Tracking** - Encourages users to build complete profiles
- **Trust Score Visualization** - Clear trust metrics for safer travel connections

### 📱 Social Features
- **Interactive Feed** - Share travel experiences, photos, and stories
- **Rich Media Support** - Upload images with Cloudinary integration
- **Community Engagement** - Connect with fellow travelers worldwide

### 🔐 Robust Security
- **End-to-End Encryption** - Secure messaging with Web Crypto API
- **Rate Limiting** - Protection against spam and abuse
- **Input Sanitization** - XSS and injection attack prevention
- **Secure Authentication** - Passport.js with multiple OAuth providers

## 🚀 Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd travel-together

# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

## 📁 Project Structure

```
travel-together/
├── collection/          # Route handlers (Controllers)
│   ├── auth.js          # Authentication routes
│   ├── buddyFinder.js   # Buddy matching logic
│   ├── chat.js          # Chat API endpoints
│   ├── posts.js         # Social feed posts
│   ├── trips.js         # Trip planning features
│   └── verify.js        # Identity verification
├── config/              # External service configurations
│   ├── cloudinary.js    # Cloudinary setup
│   └── passport.js      # Passport authentication config
├── docs/                # Comprehensive documentation
├── init/                # Database initialization
├── middleware/          # Express middleware
│   ├── auth.js          # Authentication middleware
│   ├── chatSecurity.js  # Chat security measures
│   ├── errorHandler.js  # Global error handling
│   ├── notFound.js      # 404 handler
│   └── upload.js        # File upload middleware
├── models/              # Database schemas
│   ├── user.js          # User model with travel preferences
│   ├── Conversation.js  # Chat conversation model
│   ├── message.js       # Chat message model
│   ├── feeds.js         # Social feed post model
│   └── trip.js          # Trip planning model
├── public/              # Static assets (CSS, JS, images)
├── scripts/             # Database seeding scripts
├── seeds/               # Seed data
├── socket/              # Socket.IO handlers
│   └── socketHandler.js # Real-time communication
├── tests/               # Test scripts and utilities
├── utils/               # Helper functions
│   ├── ExpressError.js  # Custom error class
│   ├── travelMatcher.js # Matching algorithm
│   ├── trustScore.js    # Trust scoring system
│   └── validation.js    # Input validation helpers
├── views/               # EJS templates
│   ├── layouts/         # Page layouts
│   ├── includes/        # Reusable components
│   ├── auth.ejs         # Login/Register page
│   ├── buddyFinder.ejs  # Buddy matching interface
│   ├── chat.ejs         # Real-time chat interface
│   ├── home.ejs         # Social feed homepage
│   └── profile.ejs      # User profile pages
└── app.js               # Application entry point
```

## 🛠️ Technology Stack

### **Backend Framework & Core**
- `express` ^5.1.0 - Web application framework
- `mongoose` ^8.18.0 - MongoDB object modeling
- `ejs` ^3.1.10 - Template engine for server-side rendering
- `ejs-mate` ^4.0.0 - EJS layout engine
- `express-ejs-layouts` ^2.5.1 - Layout middleware

### **Authentication & Security**
- `passport` ^0.7.0 - Authentication middleware
- `passport-local` ^1.0.0 - Local authentication strategy
- `passport-local-mongoose` ^8.0.0 - Mongoose integration for Passport
- `bcryptjs` ^3.0.2 - Password hashing
- `express-session` ^1.18.2 - Session management
- `connect-flash` ^0.1.1 - Flash messages
- `express-rate-limit` ^8.1.0 - Rate limiting
- `validator` ^13.15.15 - Input validation
- `xss` ^1.0.15 - XSS protection

### **Real-time Communication**
- `socket.io` ^4.8.1 - Real-time bidirectional communication

### **File Upload & Media**
- `multer` ^2.0.2 - File upload middleware
- `cloudinary` ^1.41.3 - Cloud media management
- `multer-storage-cloudinary` ^4.0.0 - Cloudinary integration for Multer

### **Utilities & Environment**
- `dotenv` ^17.2.1 - Environment variable management
- `method-override` ^3.0.0 - HTTP method override
- `nodemon` ^3.1.10 - Development auto-restart

## 🧠 Matching Algorithm

The Travel Together matching algorithm uses a multi-layered scoring system to find compatible travel buddies:

### **Travel DNA Layers**
1. **Motives** (30% weight) - What drives your travel (Adventurer, Foodie, Cultural Explorer, etc.)
2. **Pace** (35% weight) - Your planning style (Itinerary Packer, Spontaneous Wanderer, Slowmad)
3. **Logistics** (20% weight) - Accommodation preferences (Backpacker, Comfort Cruiser, Luxury Traveler)
4. **Solo Style** (15% weight) - Social preferences (Independent Introvert, Extroverted Connector)

### **Compatibility Scoring**
- Scores range from 0-100%
- 80%+: Excellent Match
- 60-79%: Good Match
- 40-59%: Moderate Match
- Below 40%: Not Recommended

## 🔐 Identity Verification

### **Multi-tier Verification System**
1. **Email Verification** - Basic account confirmation (+10 trust points)
2. **LinkedIn OAuth** - Professional identity verification (+10 trust points)
3. **Government ID Verification** - Persona.io integration for official ID verification (+15 trust points)

### **Trust Score Calculation**
- **Profile Completion** (50% weight) - Based on filled profile fields
- **Verifications** (40 points total) - Email, Government ID, LinkedIn, General
- **Account Age** (5 points) - Longer accounts get bonus points
- **Reviews** (5 points) - Community feedback

## 💬 Real-time Chat Features

- **Instant Messaging** - Real-time communication with Socket.IO
- **End-to-End Encryption** - Client-side encryption with Web Crypto API
- **Typing Indicators** - Real-time typing status
- **Online Presence** - See when contacts are online
- **Message History** - Persistent conversation storage
- **Ephemeral Messages** - Auto-deleting messages for privacy
- **Group Chats** - Multi-user conversation support
- **Push Notifications** - Offline message alerts

## 🗃️ Database Schema Overview

### **User Model**
- Personal information (username, email, age, location, bio)
- Travel DNA preferences (motives, pace, logistics, solo style)
- Verification status (email, LinkedIn, government ID)
- Trust metrics (trustScore, profileCompletionPercentage)
- Reviews and ratings

### **Trip Model**
- Trip details (name, destination, dates)
- Planning information (budget, pace, description)
- Participants and invitations
- Trip status tracking

### **Chat Models**
- Conversation threads (individual and group)
- Message storage with encryption support
- Read receipts and delivery status

## ⚙️ Environment Configuration

Create a `.env` file in the root directory with the following variables:

```
# Database
MONGO_URI=mongodb://127.0.0.1:27017/travel_together
PORT=3000
SESSION_SECRET=your_secure_session_secret

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# OAuth Providers
LINKEDIN_KEY=your_linkedin_key
LINKEDIN_SECRET=your_linkedin_secret
LINKEDIN_CALLBACK_URL=http://localhost:3000/verify/linkedin/callback

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback

# Email Service
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM="Travel Together <noreply@travel-together.com>"

# Persona Verification
PERSONA_API_KEY=your_persona_api_key
PERSONA_WEBHOOK_SECRET=your_webhook_secret
PERSONA_TEMPLATE_ID=your_template_id
PERSONA_ENVIRONMENT_ID=your_environment_id
```

## 🧪 Testing

```bash
# Run all tests
cd tests
node test-complete.js

# Run specific tests
node test-auth.js
node test-chat.js
node test-db-users.js
```

## 📚 Documentation

Comprehensive documentation is available in the `docs/` folder:
- `PROJECT_DOCUMENTATION.md` - Complete technical overview
- `PERSONA_VERIFICATION_GUIDE.md` - Identity verification setup
- `AUTHENTICATION_GUIDE.md` - Authentication system details
- `MESSAGING-FIX-GUIDE.md` - Chat system implementation
- OAuth setup guides for Google and LinkedIn
- Email configuration guides

## 🚀 Deployment

### **Production Environment**
1. Set `NODE_ENV=production` in environment variables
2. Use a production MongoDB instance
3. Configure production Persona credentials
4. Set up proper SSL certificates
5. Configure production email service

### **Scaling Considerations**
- Use Redis for session storage in production
- Implement database indexing for better query performance
- Use a CDN for static assets
- Implement load balancing for high traffic

## 🤝 Contributing

This is a private project. For questions or issues, contact the development team.

## 📄 License

Private - All rights reserved
