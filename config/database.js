const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);
    
    // Test the connection
    const db = mongoose.connection;
    db.on('error', console.error.bind(console, '❌ MongoDB connection error:'));
    db.once('open', function() {
      console.log('🎯 MongoDB connection established successfully');
    });
    
  } catch (error) {
    console.error('❌ Database connection error:', error.message);
    console.log('💡 Make sure:');
    console.log('   1. MongoDB is running');
    console.log('   2. MONGODB_URI is correct in .env file');
    console.log('   3. Your IP is whitelisted in MongoDB Atlas (if using cloud)');
    process.exit(1);
  }
};

module.exports = connectDB;