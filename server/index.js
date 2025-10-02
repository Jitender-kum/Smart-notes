// smart-notes/server/index.js (Updated with Timeout Middleware and Socket Fix)

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const timeout = require('connect-timeout'); 

// 1. New Imports: Auth, Notes, aur AI routes import karein
const authRoutes = require('./routes/auth');
const noteRoutes = require('./routes/notes'); 
const aiRoutes = require('./routes/ai'); 

const app = express();

// --- Middleware Section ---

// FIX 1: Express Middleware Timeout (60 seconds)
app.use(timeout('60s')); 
app.use(cors()); 
app.use(express.json());

// अगर टाइमआउट हो जाए, तो आगे की प्रोसेसिंग रोक दें
function haltOnTimedout (req, res, next) {
  if (!req.timedout) next();
}

// --- Routes Section ---

// 3. Routes ko use karein, aur timeout handler apply karein
app.use('/api/auth', authRoutes, haltOnTimedout);
app.use('/api/notes', noteRoutes, haltOnTimedout); 
app.use('/api/ai', aiRoutes, haltOnTimedout); 

// --- Server Configuration ---

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-notes-dev';

app.get('/api/ping', (req, res) => res.json({ ok: true, msg: 'pong' }));

// Database Connection and Server Start Logic
if (process.env.MONGO_URI) {
  mongoose.connect(MONGO_URI)
    .then(() => {
      console.log('MongoDB connected');
      // 💡 CRITICAL FIX: Server instance ko save karein
      const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
      
      // 💡 CRITICAL FIX 2: Manually Node.js socket timeout ko badhaayein (90 seconds)
      server.timeout = 90000; 
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err.message || err);
      app.listen(PORT, () => console.log(`Server running (mongo failed) on port ${PORT}`));
    });
} else {
  // Start server without DB (for initial dev)
  app.listen(PORT, () => console.log(`Server running on port ${PORT} (no Mongo)`));
}
