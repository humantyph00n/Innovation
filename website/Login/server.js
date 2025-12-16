// Importing Node JS libraries
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const mongo = require('connect-mongo');
const mongoose = require('mongoose');

const { GameManager } = require("../../dist/models/services/GameManager");

// Create the server
const server = express();

// Middleware
server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection check and session configuration
async function initializeSession() {
  try {
    // Check MongoDB connection
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // 5 second timeout
      socketTimeoutMS: 45000,
    });
    
    console.log('[Server] MongoDB connection verified successfully');
    
    // Session configuration with MongoDB store
    server.use(session({ 
      secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, // DB secret and optimized store settings
      store: mongo.create({ mongoUrl: process.env.MONGODB_URI, touchAfter: 24 * 3600, mongoOptions: { serverSelectionTimeoutMS: 5000 }}), // 1 day
      cookie: { secure: process.env.HTTPSENABLED || false, httpOnly: true, sameSite: 'strict', maxAge: 1000 * 60 * 60 * 24 * 3 } // 3 days
    }));

    console.log('[Server] Server session configured successfully');
    
    return true;
  } catch (error) {
    console.error('[Server] MongoDB connection check failed:', error.message);
    throw new Error(`Failed to establish MongoDB connection for session store: ${error.message}`);
  }
}

async function restoreServerState() {
  try {
    await server.locals.gameManager.restoreActiveGames();

    console.log('[Server] gameManager state restored successfully with active games');
  } catch (error) {
    console.error('Failed to restore gameManager state:', error);
    throw error;
  }
}

// Initialize session with MongoDB check
initializeSession().then(() => {
  console.log('Session middleware initialized with MongoDB store');

  // Make manager available to routes (via server.locals)
  server.locals.gameManager = GameManager.getInstance();
  
  // Import and mount routers under /api
  server.use('/api/auth', require('./routes/auth'));
  server.use('/api/tables', require('./routes/tables'));
  server.use('/api/games', require('./routes/games'));
  server.use('/api/gameAction', require('./routes/gameAction'));

  console.log('[Server] Server routing enabled successfully');

  // lobby route
  server.get('/lobby', (req, res) => {
    if (req.session.userID) {
      // res.setHeader('Content-Type', 'text/event-stream');
      // res.setHeader('Cache-Control', 'no-cache');
      // res.setHeader('Connection', 'keep-alive');
      res.sendFile(path.join(__dirname, 'public', 'lobby.html'));
    }
    else res.redirect('/');
  });

  // simple page route
  server.get('/', (req, res) => {
    if (req.session.userID) {
      // res.setHeader('Content-Type', 'text/event-stream');
      // res.setHeader('Cache-Control', 'no-cache');
      // res.setHeader('Connection', 'keep-alive');
      
      res.sendFile(path.join(__dirname, 'public', 'lobby.html'));
    }
    else res.sendFile(path.join(__dirname, 'public', 'login.html'));
  });

  // Start server
  server.listen(process.env.PORT || 30128, () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 30128}`);
  });
  
}).catch((error) => {
  console.error('Fatal error during initialization:', error);
  console.error('Server cannot start without a valid MongoDB connection for session storage');
  process.exit(1);
});