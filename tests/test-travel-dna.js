/**
 * Test script for the two-layer Travel DNA system
 */

const mongoose = require('mongoose');
const User = require('./models/user');
const Post = require('./models/feeds');
const { calculateCompatibility, findCompatibleUsers, getTravelDNASummary } = require('./utils/travelMatcher');
require('dotenv').config();

async function testTravelDNA() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/travel_together');
    console.log('✅ Connected to MongoDB');

    // Test 1: Create sample users with Travel DNA
    console.log('\n📝 Test 1: Creating sample users with Travel DNA...');
    
    const user1 = await User.findOne({ email: 'adventurer@test.com' });
    if (!user1) {
      const newUser1 = new User({
        username: 'AdventureSeeker',
        email: 'adventurer@test.com',
        travelDNA: {
          motives: ['Adventurer', 'Nature Lover'],
          pace: 'Spontaneous Wanderer',
          logistics: 'Backpacker (Hostels)',
          soloStyle: 'Extroverted Connector'
        }
      });
      await User.register(newUser1, 'password123');
      console.log('✅ Created user: AdventureSeeker');
    } else {
      console.log('ℹ️ User AdventureSeeker already exists');
    }

    const user2 = await User.findOne({ email: 'planner@test.com' });
    if (!user2) {
      const newUser2 = new User({
        username: 'DetailedPlanner',
        email: 'planner@test.com',
        travelDNA: {
          motives: ['Cultural Explorer'],
          pace: 'Itinerary Packer',
          logistics: 'Comfort Cruiser (Hotels/Airbnb)',
          soloStyle: 'Independent Introvert'
        }
      });
      await User.register(newUser2, 'password123');
      console.log('✅ Created user: DetailedPlanner');
    } else {
      console.log('ℹ️ User DetailedPlanner already exists');
    }

    // Test 2: Calculate compatibility
    console.log('\n🔍 Test 2: Testing compatibility matching...');
    const testUser1 = await User.findOne({ email: 'adventurer@test.com' });
    const testUser2 = await User.findOne({ email: 'planner@test.com' });
    
    if (testUser1 && testUser2) {
      const compatibility = calculateCompatibility(testUser1, testUser2);
      console.log('\n🧬 Compatibility between AdventureSeeker and DetailedPlanner:');
      console.log(`   Score: ${compatibility.score}/100`);
      console.log(`   Recommendation: ${compatibility.recommendation}`);
      console.log(`   Breakdown:`, compatibility.breakdown);
    }

    // Test 3: Create a post with postType (Layer 2)
    console.log('\n📮 Test 3: Creating test post with Post Type...');
    const existingPost = await Post.findOne({ content: /taxi.*airport/i });
    
    if (!existingPost && testUser1) {
      const testPost = new Post({
        author: testUser1._id,
        content: "Anyone need to split a taxi to the airport tomorrow at 8 AM? I'm at Happy Hostel.",
        category: 'Question',
        postType: 'Utility Partner'
      });
      await testPost.save();
      console.log('✅ Created test post with Post Type: Utility Partner');
    } else {
      console.log('ℹ️ Test post already exists');
    }

    // Test 4: Get Travel DNA summary
    console.log('\n📊 Test 4: Getting Travel DNA summaries...');
    if (testUser1) {
      const summary1 = getTravelDNASummary(testUser1);
      console.log(`   ${testUser1.username}: ${summary1}`);
    }
    if (testUser2) {
      const summary2 = getTravelDNASummary(testUser2);
      console.log(`   ${testUser2.username}: ${summary2}`);
    }

    // Test 5: Find compatible users
    console.log('\n🤝 Test 5: Finding compatible users for AdventureSeeker...');
    const allUsers = await User.find({ _id: { $ne: testUser1._id } });
    const matches = findCompatibleUsers(testUser1, allUsers, 40);
    
    console.log(`   Found ${matches.length} compatible users:`);
    matches.slice(0, 3).forEach(match => {
      console.log(`   - ${match.user.username}: ${match.compatibility.score}% (${match.compatibility.recommendation})`);
    });

    console.log('\n✅ All tests completed successfully!');
    console.log('\n📌 Summary of Two-Layer System:');
    console.log('   Layer 1 (Travel DNA): Defines permanent travel profile for long-term matching');
    console.log('   Layer 2 (Post Type): Defines immediate needs for daily social feed');
    console.log('\n🎯 Next steps:');
    console.log('   1. Visit http://localhost:3000/auth/profile/edit to set your Travel DNA');
    console.log('   2. Create a post at http://localhost:3000/feeds/new with a Post Type');
    console.log('   3. Find compatible buddies at http://localhost:3000/buddy-finder');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n📴 Disconnected from MongoDB');
    process.exit(0);
  }
}

testTravelDNA();
