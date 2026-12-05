const express = require('express');
require('dotenv').config();
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const auth = require('./middleware/auth');

const app = express();

// Configure CORS for production and development
const clientUrl = process.env.CLIENT_URL;
if (clientUrl && clientUrl !== '*') {
  const allowedOrigins = clientUrl.split(',').map(url => url.trim());
  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return callback(null, true);
      }
      return callback(new Error(`CORS error: Origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
} else {
  // Allow all origins by default if CLIENT_URL is not specified or set to *
  app.use(cors());
}

app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'movieJWT_key';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sidh4249_db_user:z4lVah37nHwWXvJE@cluster0.54jfxrn.mongodb.net/?appName=Cluster0';

if (!MONGODB_URI) {
  console.warn('[CineFy Backend] WARNING: MONGODB_URI is not defined. Database operations will fail until configured.');
} else {
  mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB:', err.message));
}

// Health check and root endpoints for cloud platforms (Render, Railway, Fly.io, Docker)
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'CineFy API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// 1. Register API
app.post('/register', async (req, res) => {
  try {
    const { fullName, username, password } = req.body;
    
    if (!fullName || !username || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    const user = new User({ fullName, username, password });
    await user.save();
    
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// 2. Login API
app.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const token = jwt.sign({ userId: user._id, username: user.username }, JWT_SECRET, { expiresIn: '1d' });
    
    res.json({ 
      message: 'Logged in successfully', 
      token, 
      user: {
        fullName: user.fullName,
        username: user.username
      } 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// 3. Add to list API (watched, toWatch, favourites)
app.post('/api/movies/:listType', auth, async (req, res) => {
  try {
    const { listType } = req.params;
    const movie = req.body; // Expecting the entire movie object or ID
    
    if (!['watched', 'toWatch', 'favourites'].includes(listType)) {
      return res.status(400).json({ error: 'Invalid list type' });
    }

    if (!movie || !movie.id) {
      return res.status(400).json({ error: 'Invalid movie data: ID is required' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Toggle logic
    const existingIndex = user[listType].findIndex(m => m.id === movie.id);
    let actionMessage = '';
    if (existingIndex > -1) {
      user[listType].splice(existingIndex, 1);
      actionMessage = `Movie removed from ${listType}`;
    } else {
      user[listType].push(movie);
      actionMessage = `Movie added to ${listType}`;
    }
    
    user.markModified(listType);
    await user.save();

    res.json({ message: actionMessage, [listType]: user[listType] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while adding movie' });
  }
});

// 4. Get profile data API (get watched, toWatch, favourites)
app.get('/api/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      fullName: user.fullName,
      username: user.username,
      watched: user.watched,
      toWatch: user.toWatch,
      favourites: user.favourites
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching profile' });
  }
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(async () => {
    await mongoose.connection.close(false);
    console.log('HTTP server and MongoDB connection closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(async () => {
    await mongoose.connection.close(false);
    console.log('HTTP server and MongoDB connection closed');
    process.exit(0);
  });
});
