const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const connectDB = require('../config/db');
const mongoose = require('mongoose');
const User = require('../models/User');
const authController = require('../controllers/authController');

function callController(controllerFn, { body = {}, headers = {} } = {}) {
  return new Promise((resolve) => {
    const req = { body, headers };
    const res = {
      _status: 200,
      status(code) { this._status = code; return this; },
      json(payload) { resolve({ status: this._status, payload }); },
    };
    controllerFn(req, res);
  });
}

(async () => {
  try {
    await connectDB();
    await User.deleteMany({});

    console.log('--- Register Parent ---');
    const parentReg = await callController(authController.register, {
      body: {
        username: 'parent1',
        email: 'parent1@test.com',
        password: 'password123',
        role: 'parent',
        phone: '1234567890',
      }
    });
    console.log(parentReg);

    console.log('\n--- Login Parent ---');
    const parentLogin = await callController(authController.login, {
      body: { email: 'parent1@test.com', password: 'password123' }
    });
    console.log(parentLogin);

    console.log('\n--- Register Doctor (pending) ---');
    const doctorReg = await callController(authController.register, {
      body: {
        username: 'doctor1',
        email: 'doctor1@test.com',
        password: 'password123',
        role: 'doctor',
        medicalLicense: 'LIC-12345',
        hospitalAffiliation: 'City Hospital',
        specialization: 'Pediatrics',
        yearsOfExperience: 5,
      }
    });
    console.log(doctorReg);

    console.log('\n--- Login Doctor (should be 403 pending) ---');
    const doctorLoginPending = await callController(authController.login, {
      body: { email: 'doctor1@test.com', password: 'password123' }
    });
    console.log(doctorLoginPending);

    console.log('\n--- Approve Doctor and Login ---');
    const doc = await User.findOne({ email: 'doctor1@test.com' });
    doc.isApproved = true;
    await doc.save();

    const doctorLogin = await callController(authController.login, {
      body: { email: 'doctor1@test.com', password: 'password123' }
    });
    console.log(doctorLogin);
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
})();
