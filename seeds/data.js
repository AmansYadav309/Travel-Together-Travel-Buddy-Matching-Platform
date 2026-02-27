const sampleUsers = [
  // --- TEAM MEMBERS ---
  {
    username: 'Aman Yadav',
    email: 'amansyadav309@gmail.com',
    password: 'password123',
    gender: 'Male',
    age: 21,
    location: 'Nagpur, India',
    bio: 'A developer building this platform! I love flexible adventure trips and exploring new tech.',
    profilePic: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Often",
      travelType: "Adventure",
      budgetPreference: "Medium",
      tripPlanningStyle: "Flexible",
    },
    travelStyle: 'Flexible Adventurer',
    verified: true,
    travelScore: 95,
  },
  {
    username: 'Hrutuja Umratkar',
    email: 'hrutujaumratkar123@gmail.com',
    password: 'password123',
    gender: 'Female',
    age: 20,
    location: 'Pune, India',
    bio: 'Passionate about design and culture. My ideal trip involves art galleries, historical sites, and a good plan.',
    profilePic: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Sometimes",
      travelType: "Cultural",
      budgetPreference: "Medium",
      tripPlanningStyle: "Planned",
    },
    travelStyle: 'Planned Culturalist',
    verified: true,
    travelScore: 98,
  },
  {
    username: 'Prakash Wagh',
    email: 'prakashwagh@gmail.com',
    password: 'password123',
    gender: 'Male',
    age: 21,
    location: 'Mumbai, India',
    bio: 'Always ready for a spontaneous trip. Low budget, high adventure, and hostels are my style.',
    profilePic: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Very Often",
      travelType: "Adventure",
      budgetPreference: "Low",
      tripPlanningStyle: "Spontaneous",
    },
    travelStyle: 'Spontaneous Backpacker',
    verified: false,
    travelScore: 60,
  },
  {
    username: 'Chandan Kumar',
    email: 'ckumar123@gmail.com',
    password: 'password123',
    gender: 'Male',
    age: 21,
    location: 'Delhi, India',
    bio: 'I travel for comfort and relaxation. Five-star hotels and well-planned leisure trips are my ideal.',
    profilePic: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Rarely",
      travelType: "Leisure",
      budgetPreference: "Luxury",
      tripPlanningStyle: "Planned",
    },
    travelStyle: 'Luxury Relaxer',
    verified: true,
    travelScore: 85,
  },
  
  // --- OTHER PERSONAS DESIGNED FOR MATCHING ---
  
  // High Match for Aman
  {
    username: 'Liam O\'Connor',
    email: 'liam.o@example.com',
    password: 'password123',
    gender: 'Male',
    age: 30,
    location: 'Dublin, Ireland',
    bio: 'Hiking mountains and capturing landscapes. I believe the best plans are the ones you make up as you go.',
    profilePic: 'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Often",
      travelType: "Adventure",
      budgetPreference: "Medium",
      tripPlanningStyle: "Flexible",
    },
    travelStyle: 'Flexible Adventurer',
    verified: true,
    travelScore: 92,
  },

  // High Match for Hrutuja
  {
    username: 'Isabella Rossi2',
    email: 'isabella2.r@example.com',
    password: 'password123',
    gender: 'Female',
    age: 26,
    location: 'Florence, Italy',
    bio: 'My travel revolves around art galleries, historical sites, and long dinners. I love having a clear plan for each day.',
    profilePic: 'https://images.unsplash.com/photo-1520466205981-da528a2455b6?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Sometimes",
      travelType: "Cultural",
      budgetPreference: "Medium",
      tripPlanningStyle: "Planned",
    },
    travelStyle: 'Planned Culturalist',
    verified: true,
    travelScore: 98,
  },

  // High Match for Prakash
  {
    username: 'Rohan Mehta',
    email: 'rohan.m@example.com',
    password: 'password123',
    gender: 'Male',
    age: 32,
    location: 'Bangalore, India',
    bio: 'Backpacker and thrill-seeker. Spontaneous trips, low budgets, and hostels are my go-to.',
    profilePic: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Very Often",
      travelType: "Adventure",
      budgetPreference: "Low",
      tripPlanningStyle: "Spontaneous",
    },
    travelStyle: 'Spontaneous Backpacker',
    verified: false,
    travelScore: 50,
  },

  // High Match for Chandan
  {
    username: 'Ananya Iyer',
    email: 'ananya.i@example.com',
    password: 'password123',
    gender: 'Female',
    age: 29,
    location: 'Chennai, India',
    bio: 'I travel for relaxation and luxury. Give me a beach, a spa, and a five-star hotel.',
    profilePic: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=300&auto=format&fit=crop',
    travelPreferences: {
      frequency: "Rarely",
      travelType: "Leisure",
      budgetPreference: "Luxury",
      
      tripPlanningStyle: "Planned",
    },
    travelStyle: 'Luxury Relaxer',
    verified: true,
    travelScore: 88,
  },
];

module.exports = sampleUsers;

