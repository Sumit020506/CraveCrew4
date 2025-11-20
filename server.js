const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/database');

// Load env vars - MUST be at the top
dotenv.config();

console.log('🚀 Starting CraveCrew Server...');
console.log('Environment:', process.env.NODE_ENV);
console.log('MongoDB URI:', process.env.MONGODB_URI ? '✓ Set' : '✗ Missing');

// Connect to database FIRST
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Log all requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/kitchens', require('./routes/kitchens'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/menu-items', require('./routes/menuItems'));

// Health check route with detailed info
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'CraveCrew API is running!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Test registration endpoint
app.post('/api/test-register', async (req, res) => {
  try {
    const User = require('./models/User');
    const testUser = await User.create({
      name: 'Test User',
      email: `test${Date.now()}@test.com`,
      password: 'Test123!',
      phone: '+1234567890',
      role: 'user'
    });
    
    res.json({ 
      success: true, 
      message: 'Test registration successful',
      userId: testUser._id 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Test registration failed',
      error: error.message 
    });
  }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/build', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ 
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;

// Only start server if MongoDB is connected
const mongoose = require('mongoose');

const startServer = () => {
  if (mongoose.connection.readyState === 1) {
    app.listen(PORT, () => {
      console.log(`✅ Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🔗 Test registration: http://localhost:${PORT}/api/test-register`);
    });
  } else {
    console.log('❌ Cannot start server: MongoDB not connected');
    process.exit(1);
  }
};

// Wait for MongoDB connection
mongoose.connection.on('connected', startServer);
mongoose.connection.on('error', (err) => {
  console.log('❌ MongoDB connection error:', err.message);
  process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  await mongoose.connection.close();
  process.exit(0);
});