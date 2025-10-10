const axios = require('axios');

async function testDebugRoutes() {
  try {
    console.log('Testing debug server routes...');
    
    // Test root route
    console.log('\n1. Testing root route...');
    const rootResponse = await axios.get('http://localhost:3005/');
    console.log('✅ Root route response:', rootResponse.data);
    
    // Test API route
    console.log('\n2. Testing API route...');
    const apiResponse = await axios.get('http://localhost:3005/api/test');
    console.log('✅ API route response:', apiResponse.data);
    
    // Test auth registration
    console.log('\n3. Testing auth registration...');
    const authResponse = await axios.post('http://localhost:3005/api/auth/register', {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
      role: 'parent',
      phone: '1234567890'
    });
    console.log('✅ Auth registration response:', authResponse.data);
    
  } catch (error) {
    console.error('❌ Debug server test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testDebugRoutes();