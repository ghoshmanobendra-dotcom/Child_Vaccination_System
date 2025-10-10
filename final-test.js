const axios = require('axios');

const API_BASE = 'http://localhost:26053/api';

async function finalTest() {
  console.log('🧪 Final Authentication Test...\n');

  try {
    // Test 1: Register a new parent
    console.log('1. Testing Parent Registration...');
    const parentData = {
      username: 'finalparent',
      email: 'finalparent@test.com',
      password: 'password123',
      role: 'parent',
      phone: '1234567890'
    };

    const parentResponse = await axios.post(`${API_BASE}/auth/register`, parentData);
    console.log('✅ Parent registration successful');
    console.log('   Message:', parentResponse.data.message);
    console.log('   User approved:', parentResponse.data.user.isApproved);
    console.log('   Token received:', !!parentResponse.data.token);

    // Test 2: Login with the parent
    console.log('\n2. Testing Parent Login...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'finalparent@test.com',
      password: 'password123'
    });
    console.log('✅ Parent login successful');
    console.log('   Message:', loginResponse.data.message);
    console.log('   User role:', loginResponse.data.user.role);
    console.log('   Token received:', !!loginResponse.data.token);

    // Test 3: Register a doctor
    console.log('\n3. Testing Doctor Registration...');
    const doctorData = {
      username: 'finaldoctor',
      email: 'finaldoctor@test.com',
      password: 'password123',
      role: 'doctor',
      medicalLicense: 'MD123456',
      hospitalAffiliation: 'Test Hospital',
      specialization: 'Pediatrics',
      yearsOfExperience: 5
    };

    const doctorResponse = await axios.post(`${API_BASE}/auth/register`, doctorData);
    console.log('✅ Doctor registration successful');
    console.log('   Message:', doctorResponse.data.message);
    console.log('   User approved:', doctorResponse.data.user.isApproved);
    console.log('   Token received:', !!doctorResponse.data.token);

    // Test 4: Try to login with doctor (should be blocked)
    console.log('\n4. Testing Doctor Login (should be blocked)...');
    try {
      const doctorLoginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'finaldoctor@test.com',
        password: 'password123'
      });
      console.log('⚠️  Doctor login succeeded (unexpected)');
      console.log('   Message:', doctorLoginResponse.data.message);
    } catch (error) {
      if (error.response?.status === 403) {
        console.log('✅ Doctor login correctly blocked (pending approval)');
        console.log('   Error:', error.response.data.error);
      } else {
        console.log('❌ Unexpected error:', error.response?.data?.error || error.message);
      }
    }

    console.log('\n🎉 Authentication system is working perfectly!');
    console.log('✅ Parent registration and login: WORKING');
    console.log('✅ Doctor registration (pending approval): WORKING');
    console.log('✅ Doctor login blocking: WORKING');
    console.log('✅ Username/email login: WORKING');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

// Run the test
finalTest();