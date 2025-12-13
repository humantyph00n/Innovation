// Importing Node JS libraries
require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const mongo = require('connect-mongo');
const mongoose = require('mongoose');

// Create the server
const app = express();

// Store SSE connections
const sseClients = new Set();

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
    
    console.log('[Server] MongoDB connection verified successfully');
    
    // Session configuration with MongoDB store
    app.use(session({ 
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

  console.log('[Server] Server routing enabled successfully');

  // GameManager service: registry + per-game queue + helpers
  const { GameManager } = require('./../../dist/models/services/GameManager');

  // instantiate manager and pass any dependencies (models, card DB, etc.)
  const gameManager = new GameManager({
     // CardDatabase: require('../../src/models/CardDatabase').CardDatabase.getInstance(),
     // GameSession: require('../../dist/models/GameSession').GameSession
  });

  // Make manager available to routes (via app.locals)
  app.locals.gameManager = gameManager;

  // SSE endpoint for real-time table updates
  app.get('/api/tables/events', (req, res) => {
    // Check authentication
    if (!req.session.userId) {
      res.status(401).json({ success: false, message: 'Not authenticated' });
      return;
    }

    // Set SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });

    // Send initial connection message
    res.write('data: {"type":"connected"}\n\n');

    // Create client object
    const client = {
      id: req.session.userId,
      response: res
    };
    sseClients.add(client);

    // Setup event listeners for GameManager events
    const onTableCreated = (tableData) => {
      const message = JSON.stringify({
        type: 'tableCreated',
        data: tableData
      });
      res.write(`data: ${message}\n\n`);
    };

    const onTableDeleted = (tableData) => {
      const message = JSON.stringify({
        type: 'tableDeleted',
        data: tableData
      });
      res.write(`data: ${message}\n\n`);
    };

    // Register event listeners
    gameManager.on('tableCreated', onTableCreated);
    gameManager.on('tableDeleted', onTableDeleted);

    // Send heartbeat every 30 seconds to keep connection alive
    const heartbeat = setInterval(() => {
      res.write('data: {"type":"heartbeat"}\n\n');
    }, 30000);

    // Clean up on client disconnect
    req.on('close', () => {
      sseClients.delete(client);
      gameManager.off('tableCreated', onTableCreated);
      gameManager.off('tableDeleted', onTableDeleted);
      clearInterval(heartbeat);
      console.log(`[SSE] Client ${req.session.userId} disconnected`);
    });

    console.log(`[SSE] Client ${req.session.userId} connected`);
  });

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