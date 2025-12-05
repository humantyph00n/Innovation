// Importing Node JS libraries
const path = require('path');
const express = require('express');
const session = require('express-session');
const mongo = require('connect-mongo');
const mongoose = require('mongoose');
require('dotenv').config();

// Create the server
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection check and session configuration
async function initializeSession() {
  try {
    // Check MongoDB connection
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // 5 second timeout
      socketTimeoutMS: 45000,
    });
    
    console.log('MongoDB connection verified successfully');
    
    // Session configuration with MongoDB store
    app.use(session({ 
      secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false, // DB secret and optimized store settings
      store: mongo.create({ mongoUrl: process.env.MONGODB_URI, touchAfter: 24 * 3600, mongoOptions: { serverSelectionTimeoutMS: 5000 }}), // 1 day
      cookie: { secure: process.env.HTTPSENABLED || false, httpOnly: true, sameSite: 'strict', maxAge: 1000 * 60 * 60 * 24 * 3 } // 3 days
    }));
    
    return true;
  } catch (error) {
    console.error('MongoDB connection check failed:', error.message);
    throw new Error(`Failed to establish MongoDB connection for session store: ${error.message}`);
  }
}

async function restoreServerState() {
  try {
    const { GameManager } = require('../../src/services/GameManager');

    const gameManager = new GameManager({
      GameSession: require('../../dist/models/GameSession').GameSession
    });

    await gameManager.restoreActiveGames();

    app.locals.gameManager = gameManager;

    console.log('Server state restored successfully with active games');
  } catch (error) {
    console.error('Failed to restore server state:', error);
    throw error;
  }
}

// Initialize session with MongoDB check
initializeSession().then(() => {
  console.log('Session middleware initialized with MongoDB store');
  
  // Import and mount routers under /api
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/tables', require('./routes/tables'));
  app.use('/api/games', require('./routes/games'));
  app.use('/api/gameAction', require('./routes/gameAction'));

  // GameManager service: registry + per-game queue + helpers
  //const { GameManager } = require('../../src/services/GameManager');

  // instantiate manager and pass any dependencies (models, card DB, etc.)
  // const gameManager = new GameManager({
  //   // CardDatabase: require('../../src/models/CardDatabase').CardDatabase.getInstance(),
  //   GameSession: require('../../dist/models/GameSession').GameSession
  // });

  // Make manager available to routes (via app.locals)
  //app.locals.gameManager = gameManager;

  // simple page route
  app.get('/', (req, res) => {
    if (req.session.userId) res.sendFile(path.join(__dirname, 'public', 'lobby.html'));
    else res.sendFile(path.join(__dirname, 'public', 'login.html'));
  });

  // Start server
  app.listen(process.env.PORT || 30128, () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 30128}`);
  });

  // Export manager so other modules (tests, workers) can register games
  //module.exports = { gameManager };
  
}).catch((error) => {
  console.error('Fatal error during initialization:', error);
  console.error('Server cannot start without a valid MongoDB connection for session storage');
  process.exit(1);
});