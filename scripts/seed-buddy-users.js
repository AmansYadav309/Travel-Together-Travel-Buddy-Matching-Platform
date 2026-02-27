require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user');

// Connect to MongoDB
mongoose.connect(process.env.DB_URL || 'mongodb://localhost:27017/travel-together', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Dummy users with complete Travel DNA for matching
const dummyUsers = [
    {
        username: 'Alex Wanderer',
        email: 'alex.wanderer@example.com',
        password: 'password123',
        age: 28,
        gender: 'Male',
        location: 'San Francisco, USA',
        bio: 'Adventure seeker and food enthusiast. Love spontaneous trips and meeting locals.',
        profilePic: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        travelDNA: {
            motives: ['Adventurer', 'Foodie'],
            pace: 'Spontaneous Wanderer',
            logistics: 'Backpacker (Hostels)',
            soloStyle: 'Extroverted Connector'
        },
        travelPreferences: {
            budgetPreference: 'Low',
            travelType: 'Adventure',
            preferredDestinations: ['Thailand', 'Peru', 'Nepal']
        },
        emailVerified: true,
        trustScore: 75
    },
    {
        username: 'Sarah Explorer',
        email: 'sarah.explorer@example.com',
        password: 'password123',
        age: 25,
        gender: 'Female',
        location: 'New York, USA',
        bio: 'Cultural explorer who loves museums, art, and trying authentic local cuisine.',
        profilePic: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400',
        travelDNA: {
            motives: ['Cultural Explorer', 'Foodie'],
            pace: 'Itinerary Packer',
            logistics: 'Comfort Cruiser (Hotels/Airbnb)',
            soloStyle: 'Extroverted Connector'
        },
        travelPreferences: {
            budgetPreference: 'Medium',
            travelType: 'Cultural',
            preferredDestinations: ['Italy', 'Japan', 'France']
        },
        emailVerified: true,
        trustScore: 82
    },
    {
        username: 'Mike Johnson',
        email: 'mike.beach@example.com',
        password: 'password123',
        age: 30,
        gender: 'Male',
        location: 'Miami, USA',
        bio: 'Beach lover and water sports enthusiast. Always chasing the perfect sunset.',
        profilePic: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400',
        travelDNA: {
            motives: ['Beach Bum', 'Party Animal'],
            pace: 'Spontaneous Wanderer',
            logistics: 'Mixed (Depends on Trip)',
            soloStyle: 'Extroverted Connector'
        },
        travelPreferences: {
            budgetPreference: 'Medium',
            travelType: 'Leisure',
            preferredDestinations: ['Bali', 'Maldives', 'Hawaii']
        },
        emailVerified: true,
        trustScore: 68
    },
    {
        username: 'Emma Wilson',
        email: 'emma.photo@example.com',
        password: 'password123',
        age: 27,
        gender: 'Female',
        location: 'Los Angeles, USA',
        bio: 'Travel photographer capturing moments around the world. Love nature and wildlife.',
        profilePic: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400',
        travelDNA: {
            motives: ['Photographer', 'Nature Lover'],
            pace: 'Slowmad',
            logistics: 'Backpacker (Hostels)',
            soloStyle: 'Independent Introvert'
        },
        travelPreferences: {
            budgetPreference: 'Low',
            travelType: 'Adventure',
            preferredDestinations: ['Iceland', 'Patagonia', 'New Zealand']
        },
        emailVerified: true,
        trustScore: 71
    },
    {
        username: 'David Martinez',
        email: 'david.soul@example.com',
        password: 'password123',
        age: 35,
        gender: 'Male',
        location: 'Austin, USA',
        bio: 'Seeking spiritual experiences and personal growth through travel. Yoga and meditation practitioner.',
        profilePic: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400',
        travelDNA: {
            motives: ['Spiritual Seeker', 'Nature Lover'],
            pace: 'Slowmad',
            logistics: 'Mixed (Depends on Trip)',
            soloStyle: 'Purpose-Driven Loner'
        },
        travelPreferences: {
            budgetPreference: 'Medium',
            travelType: 'Cultural',
            preferredDestinations: ['India', 'Tibet', 'Bhutan']
        },
        emailVerified: true,
        trustScore: 79
    },
    {
        username: 'Lisa Anderson',
        email: 'lisa.history@example.com',
        password: 'password123',
        age: 32,
        gender: 'Female',
        location: 'Boston, USA',
        bio: 'History buff exploring ancient civilizations and archaeological sites worldwide.',
        profilePic: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400',
        travelDNA: {
            motives: ['History Buff', 'Cultural Explorer'],
            pace: 'Itinerary Packer',
            logistics: 'Comfort Cruiser (Hotels/Airbnb)',
            soloStyle: 'Purpose-Driven Loner'
        },
        travelPreferences: {
            budgetPreference: 'High',
            travelType: 'Cultural',
            preferredDestinations: ['Egypt', 'Greece', 'Rome']
        },
        emailVerified: true,
        trustScore: 85
    },
    {
        username: 'Ryan Cooper',
        email: 'ryan.thrill@example.com',
        password: 'password123',
        age: 26,
        gender: 'Male',
        location: 'Denver, USA',
        bio: 'Adrenaline junkie looking for the next extreme adventure. Skydiving, bungee jumping, you name it!',
        profilePic: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
        travelDNA: {
            motives: ['Thrill Seeker', 'Adventurer'],
            pace: 'Spontaneous Wanderer',
            logistics: 'Backpacker (Hostels)',
            soloStyle: 'Extroverted Connector'
        },
        travelPreferences: {
            budgetPreference: 'Medium',
            travelType: 'Adventure',
            preferredDestinations: ['New Zealand', 'Switzerland', 'Costa Rica']
        },
        emailVerified: true,
        trustScore: 73
    },
    {
        username: 'Sophia Taylor',
        email: 'sophia.plan@example.com',
        password: 'password123',
        age: 29,
        gender: 'Female',
        location: 'Seattle, USA',
        bio: 'Detail-oriented traveler who plans every aspect of the trip. Efficiency and comfort are key.',
        profilePic: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400',
        travelDNA: {
            motives: ['Cultural Explorer', 'Foodie'],
            pace: 'Itinerary Packer',
            logistics: 'Luxury Traveler',
            soloStyle: 'Hesitant First-Timer'
        },
        travelPreferences: {
            budgetPreference: 'High',
            travelType: 'Leisure',
            preferredDestinations: ['Dubai', 'Singapore', 'Monaco']
        },
        emailVerified: true,
        trustScore: 77
    },
    {
        username: 'Jake Brown',
        email: 'jake.nomad@example.com',
        password: 'password123',
        age: 31,
        gender: 'Male',
        location: 'Portland, USA',
        bio: 'Digital nomad living the slow travel lifestyle. Work remotely and explore deeply.',
        profilePic: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400',
        travelDNA: {
            motives: ['Cultural Explorer', 'Nature Lover'],
            pace: 'Slowmad',
            logistics: 'Mixed (Depends on Trip)',
            soloStyle: 'Independent Introvert'
        },
        travelPreferences: {
            budgetPreference: 'Medium',
            travelType: 'Solo',
            preferredDestinations: ['Portugal', 'Mexico', 'Vietnam']
        },
        emailVerified: true,
        trustScore: 81
    },
    {
        username: 'Maya Garcia',
        email: 'maya.party@example.com',
        password: 'password123',
        age: 24,
        gender: 'Female',
        location: 'Las Vegas, USA',
        bio: 'Life of the party! Love experiencing nightlife and making friends wherever I go.',
        profilePic: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400',
        travelDNA: {
            motives: ['Party Animal', 'Foodie'],
            pace: 'Spontaneous Wanderer',
            logistics: 'Comfort Cruiser (Hotels/Airbnb)',
            soloStyle: 'Extroverted Connector'
        },
        travelPreferences: {
            budgetPreference: 'Medium',
            travelType: 'Group',
            preferredDestinations: ['Ibiza', 'Bangkok', 'Barcelona']
        },
        emailVerified: true,
        trustScore: 69
    }
];

async function seedUsers() {
    try {
        // Clear existing dummy users (optional)
        console.log('🗑️  Removing existing dummy users...');
        await User.deleteMany({ email: { $regex: '@example.com$' } });

        console.log('👥 Creating new dummy users with Travel DNA...');
        
        for (const userData of dummyUsers) {
            // Use passport-local-mongoose register method
            const user = new User({
                username: userData.username,
                email: userData.email,
                age: userData.age,
                gender: userData.gender,
                location: userData.location,
                bio: userData.bio,
                profilePic: userData.profilePic,
                travelDNA: userData.travelDNA,
                travelPreferences: userData.travelPreferences,
                emailVerified: userData.emailVerified,
                trustScore: userData.trustScore
            });

            await User.register(user, userData.password);
            console.log(`✅ Created user: ${userData.username}`);
        }

        console.log('\n🎉 Successfully seeded', dummyUsers.length, 'users with Travel DNA!');
        console.log('\n📊 User Summary:');
        console.log('------------------');
        dummyUsers.forEach(user => {
            console.log(`${user.username}: ${user.travelDNA.pace} • ${user.travelDNA.motives.join(', ')}`);
        });
        
        console.log('\n🔐 All users have password: password123');
        console.log('\n💡 Now users should get 2-3 matches in Buddy Finder based on Travel DNA compatibility!');
        
    } catch (error) {
        console.error('❌ Error seeding users:', error);
    } finally {
        await mongoose.connection.close();
        console.log('\n👋 Database connection closed');
    }
}

seedUsers();
