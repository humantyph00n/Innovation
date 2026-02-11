// Auth Routes
// Handles: register, login, logout, user, check
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const authRouter = express.Router();

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI).then()
  .catch(error => console.error('MongoDB connection error:', error));

// User Schema
const userSchema = new mongoose.Schema({
    userID: {
        type: Number,
        unique: true
    },
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: 6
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
        minlength: 8
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    userStatus: {
        type: String,
        enum: ['active', 'suspended', 'banned'],
        default: 'active'
    },
    statusStart: {
        type: Date,
        default: Date.now
    }
});

const User = mongoose.model('User', userSchema);

const userInfoSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    gamesCreated: {
        type: Number,
        default: 0
    },
    tablesOpen: {
        type: Array
    },
    gamesAwaiting: {
        type: Array
    },
    gamesActive: {
        type: Array
    },
    wins: {
        type: Number,
        default: 0
    },
    losses: {
        type: Number,
        default: 0
    }
});

const UserInfo = mongoose.model('UserInfo', userInfoSchema);

// POST /api/auth/register
// Register a new user
authRouter.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validate input
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    
    // Validate field lengths
    if (username.length < 6) {
      return res.status(400).json({ success: false, message: 'Username must be at least 6 characters' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    // Check for offensive content in username
    const offensiveCheck = await GameManager.getInstance().offensiveNameCheck(username);
    if (offensiveCheck.success === true) {
      return res.status(400).json({ success: false, message: offensiveCheck.message });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    // Salt and hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const user = new User({
      username,
      email,
      password: hashedPassword
    });

    await user.save();
    
    const userInfo = new UserInfo({
      user: user._id,
      gamesCreated: 0,
      gamesAwaiting: [],
      gamesActive: [],
      wins: 0,
      losses: 0
    });

    await userInfo.save();

    // Set session
    req.session.userID = user._id;
    req.session.username = user.username;

    return res.status(200).json({ success: true, message: 'Registered successfully', userID: user._id, username: user.username });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// POST /api/auth/login
// Log in an existing user
authRouter.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Missing username/email or password' });
    }

    // Find user by username or email
    const user = await User.findOne({
      $or: [{ username }, { email: username }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Suspended/Banned check;
    if (user.userStatus !== 'active') {
      return res.status(403).json({ success: false, message: `Account is ${user.userStatus}` });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Set session
    req.session.userID = user.id;
    req.session.username = username;

    // Respond with success
    return res.status(200).json({ success: true, message: 'Logged in successfully', userID: user.id, username: user.username });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// POST /api/auth/logout
// Log out the current user
authRouter.post('/logout', (req, res) => {
  req.session.destroy(error => {
    if (error) {
      console.error('Logout error:', error);
      return res.status(500).json({ success: false, message: 'Logout failed' });
    }
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  });
});

// GET /api/auth/user
// Get current user
authRouter.get('/user', async (req, res) => {
  // Check authentication inline
  if (!req.session.userID) {
    return res.status(401).json({
        success: false,
        message: 'Please sign in'
      });
  }
  
  try {
    const user = await User.findById(req.session.userID).select('-password');
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
        success: false,
        message: 'Failed to fetch user data'
      });
  }
});

// GET /api/auth/check
// Check authentication status
authRouter.get('/check', (req, res) => {
  if (req.session.userID) {
    return res.status(200).json({
      authenticated: true,
      username: req.session.username,
      userID: req.session.userID
    });
  } else {
    return res.status(401).json({
        success: false,
        message: 'Please sign in'
      });
  }
});

export { authRouter };