// Importing Node JS libraries
import dotenv from 'dotenv';
dotenv.config();
import path from 'path';
import express from 'express';
import session from 'express-session';
import cors from 'cors';
import mongo from 'connect-mongo';
import mongoose from 'mongoose';

import { GameManager } from './dist/Services/GameManager.js';

import { authRouter } from './src/Routes/Auth.js';
import { tablesRouter } from './src/Routes/Tables.js';
//import gamesRouter from './routes/games.js';
//import gameActionRouter from './routes/gameAction.js';

// Create __dirname equivalent for ES modules
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create the server
const server = express();

// Middleware
server.use(express.json());
server.use(express.urlencoded({ extended: true }));
server.use(express.static(path.join(__dirname, 'src/Pages')));

server.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'] // Explicitly allow Content-Type
}));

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

    // server.use((req, res) => {
    //   res.header('Access-Control-Allow-Credentials', true);
    //   res.header('Access-Control-Allow-Origin', req.headers.origin);
    //   res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    //   res.header('Access-Control-Allow-Headers', 'X-Requested-With, X-HTTP-Method-Override, Content-Type, Accept, Authorization');
    // });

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
  
  // Mount routers under /api
  server.use('/api/auth', authRouter);
  server.use('/api/tables', tablesRouter);
  //server.use('/api/games', gamesRouter);
  //server.use('/api/gameAction', gameActionRouter);

  console.log('[Server] Server routing enabled successfully');

  // /table/data route
  server.get('/api/table/data', (req, res) => {
    if (req.session.userID) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive'); 
    }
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