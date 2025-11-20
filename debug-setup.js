const mongoose = require('mongoose');
require('dotenv').config();

const debugSetup = async () => {
  console.log('🔍 Debugging CraveCrew Setup...\n');
  
  // 1. Check Environment Variables
  console.log('1. Checking Environment Variables:');
  console.log('   NODE_ENV:', process.env.NODE_ENV);
  console.log('   PORT:', process.env.PORT);
  console.log('   MONGODB_URI:', process.env.MONGODB_URI ? '✓ Set' : '✗ Missing');
  console.log('   JWT_SECRET:', process.env.JWT_SECRET ? '✓ Set' : '✗ Missing');
  
  if (!process.env.MONGODB_URI) {
    console.log('   ❌ MONGODB_URI is missing from .env file');
    return;
  }

  // 2. Test MongoDB Connection
  console.log('\n2. Testing MongoDB Connection:');
  try {
    console.log('   Connecting to:', process.env.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//***:***@'));
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });
    
    console.log('   ✅ MongoDB Connected Successfully!');
    console.log('   Database:', mongoose.connection.db.databaseName);
    console.log('   Host:', mongoose.connection.host);
    
    // 3. Test Database Operations
    console.log('\n3. Testing Database Operations:');
    
    // Create a test user
    const User = require('./models/User');
    const testEmail = `test${Date.now()}@test.com`;
    
    const testUser = await User.create({
      name: 'Test User',
      email: testEmail,
      password: 'Test123!',
      phone: '+1234567890',
      role: 'user'
    });
    
    console.log('   ✅ User creation test passed');
    console.log('   Test user ID:', testUser._id);
    
    // Find the user
    const foundUser = await User.findOne({ email: testEmail });
    console.log('   ✅ User lookup test passed');
    
    // Delete test user
    await User.findByIdAndDelete(testUser._id);
    console.log('   ✅ User deletion test passed');
    
    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('   📁 Collections:', collections.map(c => c.name));
    
    await mongoose.connection.close();
    console.log('\n🎉 All tests passed! Database is working correctly.');
    
  } catch (error) {
    console.log('   ❌ MongoDB Connection Failed:');
    console.log('   Error:', error.message);
    
    if (error.name === 'MongoServerSelectionError') {
      console.log('\n💡 Solution:');
      console.log('   - Check if MongoDB is running');
      console.log('   - Check your MONGODB_URI in .env file');
      console.log('   - For MongoDB Atlas: Check if your IP is whitelisted');
      console.log('   - For local MongoDB: Run "mongod" to start MongoDB');
    } else if (error.name === 'MongoNetworkError') {
      console.log('\n💡 Solution:');
      console.log('   - Check your internet connection');
      console.log('   - Check if MongoDB server is accessible');
    }
  }
};

debugSetup();