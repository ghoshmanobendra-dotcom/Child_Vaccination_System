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

// Import and register routes
try {
  const authRoutes = require('./routes/auth');
  const childRoutes = require('./routes/childRoutes');
  const adminRoutes = require('./routes/admin');
  const vaccinationRoutes = require('./routes/vaccination');
  const userRoutes = require('./routes/userRoutes');
  
  app.use('/api/auth', authRoutes);
  app.use('/api/children', childRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/vaccination', vaccinationRoutes);
  app.use('/user', userRoutes);
  
  console.log('All routes loaded successfully');
} catch (error) {
  console.error('Error loading routes:', error.message);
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

// ====== Session (optional for OAuth, not needed for JWT) ======
// app.use(
//   session({
//     secret: process.env.SESSION_SECRET || 'supersecret',
//     resave: false,
//     saveUninitialized: false,
//     store: MongoStore.create({
//       mongoUrl: process.env.MONGO_URI || 'mongodb://localhost:27017/vaccination_portal',
//       ttl: 24 * 60 * 60,
//     }),
//     cookie: {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === 'production',
//       sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
//       maxAge: 24 * 60 * 60 * 1000,
//     },
//   })
// );

// ====== Passport (disabled for JWT auth) ======
// app.use(passport.initialize());
// app.use(passport.session());

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  res.status(500).json({ message: 'Server error', error: err.message });
});
