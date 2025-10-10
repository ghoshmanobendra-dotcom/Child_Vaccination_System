const axios = require('axios');

async function testMinimalFinal() {
  try {
    console.log('Testing minimal server...');
    const response = await axios.get('http://localhost:3001/');
    console.log('✅ Minimal server response:', response.data);
    
    const apiResponse = await axios.get('http://localhost:3001/api/test');
    console.log('✅ API response:', apiResponse.data);
  } catch (error) {
    console.error('❌ Minimal server test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testMinimalFinal();