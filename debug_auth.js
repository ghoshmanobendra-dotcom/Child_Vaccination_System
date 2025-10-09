// Debug authentication issues
const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function debugAuth() {
  console.log('🔍 Debugging Authentication Issues...\n');

  try {
    // Test 1: Check if backend is accessible
    console.log('1. Testing backend accessibility...');
    const healthResponse = await axios.get('http://localhost:3000/');
    console.log('✅ Backend is accessible:', healthResponse.data);

    // Test 2: Test CORS with frontend origin
    console.log('\n2. Testing CORS with frontend origin...');
    try {
      const corsResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'admin@vaccination-portal.com',
        password: 'admin123'
      }, {
        headers: {
          'Origin': 'http://localhost:5173',
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ CORS test successful:', corsResponse.data.message);
    } catch (corsError) {
      console.log('❌ CORS test failed:', corsError.response?.data || corsError.message);
    }

    // Test 3: Test registration
    console.log('\n3. Testing registration...');
    try {
      const regResponse = await axios.post(`${API_BASE}/auth/register`, {
        username: 'debugparent',
        email: 'debug@test.com',
        password: 'password123',
        role: 'parent',
        phone: '1234567890'
      }, {
        headers: {
          'Origin': 'http://localhost:5173',
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Registration successful:', regResponse.data.message);
      console.log('   User ID:', regResponse.data.user.id);
      console.log('   Is Approved:', regResponse.data.user.isApproved);
    } catch (regError) {
      console.log('❌ Registration failed:', regError.response?.data || regError.message);
    }

    // Test 4: Test login
    console.log('\n4. Testing login...');
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'debug@test.com',
        password: 'password123'
      }, {
        headers: {
          'Origin': 'http://localhost:5173',
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Login successful:', loginResponse.data.message);
      console.log('   User role:', loginResponse.data.user.role);
      console.log('   Token length:', loginResponse.data.token?.length || 0);
    } catch (loginError) {
      console.log('❌ Login failed:', loginError.response?.data || loginError.message);
    }

    // Test 5: Test admin login
    console.log('\n5. Testing admin login...');
    try {
      const adminLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'admin@vaccination-portal.com',
        password: 'admin123'
      }, {
        headers: {
          'Origin': 'http://localhost:5173',
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Admin login successful:', adminLoginResponse.data.message);
      console.log('   User role:', adminLoginResponse.data.user.role);
      console.log('   Token length:', adminLoginResponse.data.token?.length || 0);
    } catch (adminError) {
      console.log('❌ Admin login failed:', adminError.response?.data || adminError.message);
    }

    console.log('\n🎯 Debug complete!');

  } catch (error) {
    console.error('❌ Debug failed:', error.message);
  }
}

debugAuth();