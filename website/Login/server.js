
// Importing Node JS libraries
const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const MongoStore = require('connect-mongo');
const bcrypt = require('bcryptjs');
const path = require('path');
//const { type } = require('os');
require('dotenv').config();

// Import CardDatabase singleton
const { CardDatabase } = require('../../src/models/CardDatabase');

// Import CardSet enumeration from enums
const { CardSet } = require('../../src/types/enums');

// Create the server and get the port number from .env
const app = express();
const PORT = process.env.PORT || 30128;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('Connected to MongoDB'))
.catch(err => console.error('MongoDB connection error:', err));

// Session configuration
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        touchAfter: 24 * 3600 // lazy session update
    }),
    cookie: {
        // secure: true,
        httpOnly: true,
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 24 // 24 hours
    }
}));

// User Schema
const userSchema = new mongoose.Schema({
    // userID: {
    //     type: Number,
    //     unique: true
    // },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// User Innovation specific data
// const userInnovationSchema = new mongoose.Schema({
//     gamesCreated: {
//         type: Number
//     },
//     gamesAwaiting: {
//         type: Array
//     },
//     gamesActive: {
//         type: Array
//     },
//     wins: {
//         type: Number
//     },
//     losses: {
//         type: Number
//     }
// });

const User = mongoose.model('User', userSchema);
// const UserInnovation = mongoose.model('userInnovation', userInnovationSchema);

// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.session.userId) {
        next();
    } else {
        res.status(401).json({ error: 'Please login to access this resource' });
    }
};

// Initialize CardDatabase singleton then load the cardsets
const cardDatabase = CardDatabase.getInstance();
// NOTE: loading card data may be done elsewhere in your app; keep this here for now
try {
    // the CardDatabase API expects a file path; adjust if your implementation differs
    // using an absolute path here for clarity
    cardDatabase.loadFromFile(CardSet.BASE, 'c:\\Users\\Darin\\Projects\\Innovation\\src\\base.json').catch(err => console.error('Card DB load error:', err));
} catch (err) {
    console.error('Card DB load threw:', err);
}

// Routes
app.get('/', (req, res) => {
    if (req.session.userId) {
        res.sendFile(path.join(__dirname, 'public', 'lobby.html'));
    } else {
        res.sendFile(path.join(__dirname, 'public', 'login.html'));
    }
});

// Register route
app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validate input
        if (!username || !email || !password) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const user = new User({
            username,
            email,
            password: hashedPassword
        });

        await user.save();

        // Create session
        req.session.userId = user._id;
        req.session.username = user.username;

        res.json({ 
            success: true, 
            message: 'Registration successful',
            username: user.username 
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Registration failed' });
    }
});

// Login route
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validate input
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        // Find user by username or email
        const user = await User.findOne({
            $or: [{ username }, { email: username }]
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Create session
        req.session.userId = user._id;
        req.session.username = user.username;

        res.json({
            success: true,
            message: 'Login successful',
            username: user.username
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});

// Logout route
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Logout failed' });
        }
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// Get current user
app.get('/api/user', isAuthenticated, async (req, res) => {
    try {
        const user = await User.findById(req.session.userId).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user data' });
    }
});

// Check authentication status
app.get('/api/check-auth', (req, res) => {
    if (req.session.userId) {
        res.json({ authenticated: true, username: req.session.username });
    } else {
        res.json({ authenticated: false });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// --- Game routing (HTTP) --------------------------------------------------
// Simple in-memory registry of GameState instances. Replace with your actual
// game registry or persistence layer as needed.
// const { GameState } = require('../../src/models/GameState');
// const games = new Map(); // gameId -> GameState
// const gameQueues = new Map(); // gameId -> Promise (simple FIFO chain)

// function enqueueGameAction(gameId, fn) {
//     const prev = gameQueues.get(gameId) || Promise.resolve();
//     const next = prev.then(() => fn()).catch(err => {
//         console.error('Error during game action:', err);
//     });
//     gameQueues.set(gameId, next);
//     // cleanup when done
//     next.finally(() => {
//         if (gameQueues.get(gameId) === next) gameQueues.delete(gameId);
//     });
//     return next;
// }

// // Allowlist of GameState methods we permit clients to invoke via routing.
// // Keep this small and explicit to avoid exposing internal APIs.
// const allowedActions = new Set([
//     'drawCard', 'meldCard', 'dogmaCard', 'achieveCard', 'decreeCard',
//     'chooseCard', 'chooseValue', 'addToPlayerHand', 'removeFromPlayerHand'
// ]);

// /**
//  * POST /api/game/action
//  * body: { gameId: string, action: string, args?: any[] }
//  * Session must contain userId
//  */
// app.post('/api/game/action', isAuthenticated, async (req, res) => {
//     try {
//         const { gameId, action, args } = req.body;
//         if (!gameId || !action) return res.status(400).json({ error: 'gameId and action required' });

//         const game = games.get(gameId);
//         if (!game) return res.status(404).json({ error: 'game not found' });

//         // Authorize: ensure user is part of the game
//         const userId = req.session.userId;
//         const playerIndex = typeof game.getPlayerIndexByUserId === 'function' ? game.getPlayerIndexByUserId(userId) : -1;
//         if (playerIndex === -1) return res.status(403).json({ error: 'not a participant in game' });

//         if (!allowedActions.has(action)) return res.status(400).json({ error: 'action not allowed' });

//         // Enqueue to serialize modifications to the same game
//         await enqueueGameAction(gameId, async () => {
//             // Call the method on the GameState instance
//             const fn = game[action];
//             if (typeof fn !== 'function') throw new Error(`Game does not implement ${action}`);

//             // If args provided, assume it's an array to spread; otherwise none.
//             const result = await fn.apply(game, Array.isArray(args) ? args : []);

//             // Optionally persist or broadcast here (not implemented)
//             res.json({ success: true, result });
//         });
//     } catch (err) {
//         console.error('Route error:', err);
//         if (!res.headersSent) res.status(500).json({ error: 'internal_server_error', details: err.message });
//     }
// });

// // Helper to register a GameState instance with a stable gameId. Call this
// // from wherever you create games on the server.
// function registerGame(gameId, gameStateInstance) {
//     games.set(gameId, gameStateInstance);
// }

// // Export registry functions for other modules to use (if required)
// module.exports.registerGame = registerGame;