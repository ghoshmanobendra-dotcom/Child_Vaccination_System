const axios = require('axios');

async function testRootFinal() {
  try {
    console.log('Testing root route...');
    const response = await axios.get('http://localhost:26053/');
    console.log('✅ Root route response:', response.data);
  } catch (error) {
    console.error('❌ Root route failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

testRootFinal();