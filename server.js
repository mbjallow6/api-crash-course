require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.static('public'));

// ============================================
// ENDPOINT 1: Proxy to JokeAPI (No Auth)
// ============================================
app.get('/api/joke', async (req, res) => {
  try {
    console.log('📨 Client requested /api/joke');
    
    // Make request to external API
    const response = await fetch('https://official-joke-api.appspot.com/jokes/random');
    
    if (!response.ok) {
      return res.status(response.status).json({
        error: `Upstream API error: ${response.status}`
      });
    }
    
    const data = await response.json();
    console.log('✅ Received joke from JokeAPI:', data.id);
    res.json(data);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      error: 'Server error',
      detail: error.message
    });
  }
});

// ============================================
// ENDPOINT 2: Get Multiple Jokes
// ============================================
app.get('/api/jokes/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const validTypes = ['general', 'knock-knock', 'programming'];
    
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        error: `Invalid type. Must be one of: ${validTypes.join(', ')}`
      });
    }
    
    const url = `https://official-joke-api.appspot.com/jokes/${type}/random?count=5`;
    const response = await fetch(url);
    
    if (!response.ok) {
      return res.status(response.status).json({
        error: `Upstream API error: ${response.status}`
      });
    }
    
    const data = await response.json();
    console.log(`✅ Retrieved ${data.length} ${type} jokes`);
    res.json(data);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      error: 'Server error',
      detail: error.message
    });
  }
});

// ============================================
// ENDPOINT 3: Health Check
// ============================================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'API Server is running',
    timestamp: new Date().toISOString()
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📖 API endpoints:`);
  console.log(`   - GET http://localhost:${PORT}/api/joke`);
  console.log(`   - GET http://localhost:${PORT}/api/jokes/type/general`);
  console.log(`   - GET http://localhost:${PORT}/api/health`);
  console.log(`\n💡 Open http://localhost:${PORT} in your browser\n`);
});
