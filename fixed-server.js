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

// Import routes
const authRoutes = require('./backend/routes/auth');
const userRoutes = require('./backend/routes/userRoutes');
const childRoutes = require('./backend/routes/childRoutes');
const adminRoutes = require('./backend/routes/admin');
const vaccinationRoutes = require('./backend/routes/vaccination');

// Register routes
app.use('/api/auth', authRoutes);
app.use('/api/children', childRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vaccination', vaccinationRoutes);
app.use('/user', userRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('Vaccine Portal API is running...');
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});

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
    const User = require('./backend/models/User');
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
    
    // Start server
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Fixed server started on port ${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();