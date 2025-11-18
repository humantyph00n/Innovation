// Importing Node JS libraries
const path = require('path');
const express = require('express');
const session = require('express-session');
const mongo = require('connect-mongo');
require('dotenv').config();

// Create the server
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
  store: mongo.create({ mongoUrl: process.env.MONGODB_URI, touchAfter: 24 * 3600 }), // lazy update once a day
  cookie: { secure: process.env.HTTPSENABLED || false, httpOnly: true, sameSite: 'strict', maxAge: 1000 * 60 * 60 * 24 * 3 } // 3 days
}));

// Import and mount routers under /api
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tables', require('./routes/tables'));
app.use('/api/games', require('./routes/games'));
app.use('/api/gameAction', require('./routes/gameAction'));

// GameManager service: registry + per-game queue + helpers
const { GameManager } = require('../../src/services/GameManager');

// instantiate manager and pass any dependencies (models, card DB, etc.)
const gameManager = new GameManager({
  // CardDatabase: require('../../src/models/CardDatabase').CardDatabase.getInstance(),
  GameSession: require('../../src/models/GameSession').GameSession
});

// Make manager available to routes (via app.locals)
app.locals.gameManager = gameManager;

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
module.exports = { gameManager };