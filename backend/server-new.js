const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = express();

// Basic middleware
app.use(express.json());
app.use(cors());

// Test routes
app.get('/', (req, res) => {
  res.send('Vaccine Portal API is running...');
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API test endpoint working!' });
});

// Import and register auth routes
try {
  const authRoutes = require('./routes/auth');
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
    
    // Create default admin user
    try {
      const User = require('./models/User');
      const existingAdmin = await User.findOne({ role: 'admin' });
      
      if (!existingAdmin) {
        const adminData = {
          username: 'admin',
          email: 'admin@vaccination-portal.com',
          password: 'admin123',
          role: 'admin',
          isApproved: true,
          isActive: true,
          approvedBy: null,
          approvedAt: new Date()
        };
        
        const admin = new User(adminData);
        await admin.save();
        console.log('✅ Default admin user created');
        console.log('📧 Email: admin@vaccination-portal.com');
        console.log('🔑 Password: admin123');
      } else {
        console.log('✅ Admin user already exists');
      }
    } catch (error) {
      console.error('❌ Error creating default admin:', error.message);
    }
    
    // Start server
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server started on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();