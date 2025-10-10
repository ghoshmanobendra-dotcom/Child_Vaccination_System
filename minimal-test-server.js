const express = require('express');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Minimal test server is running!');
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API test endpoint working!' });
});

const PORT = 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Minimal test server started on port ${PORT}`);
});