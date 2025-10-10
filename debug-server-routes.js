const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();

// Basic middleware
app.use(express.json());
app.use(cors());

// Debug middleware
app.use((req, res, next) => {
  console.log(`Request: ${req.method} ${req.path}`);
  next();
});

// Test routes
app.get('/', (req, res) => {
  console.log('Root route hit');
  res.send('Debug server is running!');
});

app.get('/api/test', (req, res) => {
  console.log('API test route hit');
  res.json({ message: 'API test endpoint working!' });
});

// Import and test auth routes
try {
  const authRoutes = require('./backend/routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('Auth routes loaded successfully');
} catch (error) {
  console.error('Error loading auth routes:', error.message);
}

// Start server
const startServer = async () => {
  try {
    // Connect to MongoDB
    console.log('🔄 Starting in-memory MongoDB server...');
    const mongoServer = await MongoMemoryServer.create();
    const mongoURI = mongoServer.getUri();
    console.log('✅ In-memory MongoDB server started');
    
    await mongoose.connect(mongoURI);
    console.log('✅ MongoDB Connected to: In-Memory Server');
    
    // Start server
    const PORT = 3005;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Debug server started on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();