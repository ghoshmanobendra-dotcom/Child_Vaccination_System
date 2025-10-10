const express = require('express');
const app = express();

app.use(express.json());

// Test route
app.get('/', (req, res) => {
  res.send('Test server is running!');
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API test endpoint working!' });
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Test server started on port ${PORT}`);
});