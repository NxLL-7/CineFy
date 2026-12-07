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
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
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
    message: 'onVYBE API is running',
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

const MAX_PLAYLISTS = User.MAX_PLAYLISTS || 6;
const MAX_PLAYLIST_ITEMS = User.MAX_PLAYLIST_ITEMS || 10;
const MAX_TOP_MOVIES = User.MAX_TOP_MOVIES || 3;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeMediaPayload = (item) => {
  const mediaType = item.media_type === 'tv' ? 'tv' : 'movie';
  return {
    id: item.id,
    media_type: mediaType,
    uid: `${mediaType}:${item.id}`,
    title: item.title || item.name || 'Untitled',
    name: item.name,
    poster_path: item.poster_path || null,
    vote_average: typeof item.vote_average === 'number' ? item.vote_average : 0,
    overview: item.overview || '',
    release_date: item.release_date || item.first_air_date || '',
    addedAt: new Date(),
  };
};

// 3. Get profile data + custom playlists
app.get('/api/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    res.json({
      fullName: user.fullName,
      username: user.username,
      maxPlaylists: MAX_PLAYLISTS,
      maxPlaylistItems: MAX_PLAYLIST_ITEMS,
      maxTopMovies: MAX_TOP_MOVIES,
      topMovies: user.topMovies || [],
      playlists: user.playlists || [],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while fetching profile' });
  }
});

// 4. Create a custom playlist (max 6 per user; optionally adds an initial show)
app.post('/api/playlists', auth, async (req, res) => {
  try {
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const initialItem = req.body?.item;
    const isPublic = req.body?.isPublic === false ? false : true;

    if (!rawName) {
      return res.status(400).json({ error: 'Playlist name is required.' });
    }
    if (rawName.length > 40) {
      return res.status(400).json({ error: 'Playlist name must be 40 characters or fewer.' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (!Array.isArray(user.playlists)) {
      user.playlists = [];
    }

    if (user.playlists.length >= MAX_PLAYLISTS) {
      return res.status(400).json({
        error: `Maximum limit of ${MAX_PLAYLISTS} playlists reached.`,
      });
    }

    const duplicate = user.playlists.some(
      (p) => p.name.toLowerCase() === rawName.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ error: 'A playlist with this name already exists.' });
    }

    const items = [];
    if (initialItem && initialItem.id) {
      items.push(normalizeMediaPayload(initialItem));
    }

    user.playlists.push({ name: rawName, isPublic, items });
    await user.save();

    const createdPlaylist = user.playlists[user.playlists.length - 1];
    res.status(201).json({
      message: initialItem?.id
        ? `Created "${rawName}" and added title`
        : `Created playlist "${rawName}"`,
      playlist: createdPlaylist,
      playlists: user.playlists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while creating playlist' });
  }
});

// 5. Rename or update visibility of a custom playlist
app.patch('/api/playlists/:playlistId', auth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const hasName = req.body?.name !== undefined;
    const hasVisibility = typeof req.body?.isPublic === 'boolean';
    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ error: 'Invalid playlist ID.' });
    }
    if (!hasName && !hasVisibility) {
      return res.status(400).json({ error: 'Provide a new name or visibility setting.' });
    }
    if (hasName) {
      if (!rawName) {
        return res.status(400).json({ error: 'Playlist name is required.' });
      }
      if (rawName.length > 40) {
        return res.status(400).json({ error: 'Playlist name must be 40 characters or fewer.' });
      }
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const playlist = user.playlists?.id(playlistId);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found.' });

    if (hasName) {
      const duplicate = user.playlists.some(
        (p) =>
          String(p._id) !== String(playlistId) &&
          p.name.toLowerCase() === rawName.toLowerCase()
      );
      if (duplicate) {
        return res.status(409).json({ error: 'Another playlist already uses that name.' });
      }
      playlist.name = rawName;
    }

    if (hasVisibility) {
      playlist.isPublic = req.body.isPublic;
    }

    await user.save();

    const actionMessage = hasVisibility && !hasName
      ? `Playlist "${playlist.name}" is now ${playlist.isPublic ? 'Public' : 'Private'}`
      : `Updated playlist "${playlist.name}"`;

    res.json({
      message: actionMessage,
      playlist,
      playlists: user.playlists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while updating playlist' });
  }
});

// 6. Delete a custom playlist
app.delete('/api/playlists/:playlistId', auth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ error: 'Invalid playlist ID.' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const playlist = user.playlists?.id(playlistId);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found.' });

    const deletedName = playlist.name;
    user.playlists.pull(playlistId);
    await user.save();

    res.json({
      message: `Deleted playlist "${deletedName}"`,
      playlists: user.playlists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while deleting playlist' });
  }
});

// 7. Toggle a movie or TV series inside a specific playlist
app.post('/api/playlists/:playlistId/items', auth, async (req, res) => {
  try {
    const { playlistId } = req.params;
    const item = req.body;

    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ error: 'Invalid playlist ID.' });
    }
    if (!item || !item.id) {
      return res.status(400).json({ error: 'Invalid media data: ID is required.' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const playlist = user.playlists?.id(playlistId);
    if (!playlist) return res.status(404).json({ error: 'Playlist not found.' });

    const normalizedItem = normalizeMediaPayload(item);

    // Match by both numeric ID and media_type so movies & TV shows with identical TMDB IDs never clash
    const existingIndex = playlist.items.findIndex((m) => {
      const savedType = m.media_type === 'tv' ? 'tv' : 'movie';
      return (
        String(m.id) === String(normalizedItem.id) &&
        savedType === normalizedItem.media_type
      );
    });

    let added = false;
    let actionMessage = '';
    if (existingIndex > -1) {
      playlist.items.splice(existingIndex, 1);
      actionMessage = `Removed from "${playlist.name}"`;
    } else {
      if (playlist.items.length >= MAX_PLAYLIST_ITEMS) {
        return res.status(400).json({
          error: `Playlist "${playlist.name}" is full (maximum ${MAX_PLAYLIST_ITEMS} titles per playlist).`,
        });
      }
      playlist.items.push(normalizedItem);
      added = true;
      actionMessage = `Added to "${playlist.name}"`;
    }

    user.markModified('playlists');
    await user.save();

    res.json({
      message: actionMessage,
      added,
      playlist,
      playlists: user.playlists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while updating playlist' });
  }
});

// 8. Toggle a movie or TV series in the user's Top 3 (max 3)
app.post('/api/top-movies', auth, async (req, res) => {
  try {
    const item = req.body;
    if (!item || !item.id) {
      return res.status(400).json({ error: 'Invalid media data: ID is required.' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (!Array.isArray(user.topMovies)) {
      user.topMovies = [];
    }

    const normalizedItem = normalizeMediaPayload(item);
    const existingIndex = user.topMovies.findIndex((m) => {
      const savedType = m.media_type === 'tv' ? 'tv' : 'movie';
      return (
        String(m.id) === String(normalizedItem.id) &&
        savedType === normalizedItem.media_type
      );
    });

    let added = false;
    let actionMessage = '';
    if (existingIndex > -1) {
      user.topMovies.splice(existingIndex, 1);
      actionMessage = 'Removed from your Top 3';
    } else {
      if (user.topMovies.length >= MAX_TOP_MOVIES) {
        return res.status(400).json({
          error: `Your Top ${MAX_TOP_MOVIES} is full (maximum ${MAX_TOP_MOVIES} titles). Remove one first.`,
        });
      }
      user.topMovies.push(normalizedItem);
      added = true;
      actionMessage = 'Added to your Top 3';
    }

    user.markModified('topMovies');
    await user.save();

    res.json({
      message: actionMessage,
      added,
      topMovies: user.topMovies,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while updating Top 3' });
  }
});

// 9. Public shared playlist lookup (only returns public playlists without auth)
app.get('/api/playlists/shared/:playlistId', async (req, res) => {
  try {
    const { playlistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ error: 'Invalid playlist link.' });
    }

    const user = await User.findOne({ 'playlists._id': playlistId }).select('username fullName playlists');
    const playlist = user?.playlists?.id(playlistId);

    if (!user || !playlist) {
      return res.status(404).json({ error: 'Playlist not found or no longer available.' });
    }

    if (playlist.isPublic === false) {
      return res.status(403).json({ error: 'This playlist is private.' });
    }

    res.json({
      owner: {
        username: user.username,
        fullName: user.fullName,
      },
      playlist: {
        _id: playlist._id,
        name: playlist.name,
        isPublic: true,
        items: playlist.items || [],
        createdAt: playlist.createdAt,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while loading shared playlist' });
  }
});

// 10. Search users by username (defined BEFORE /api/users/:username)
app.get('/api/users/search', async (req, res) => {
  try {
    const raw = typeof req.query?.q === 'string' ? req.query.q.trim().replace(/^@+/, '') : '';
    if (!raw) {
      return res.json({ users: [] });
    }

    const pattern = new RegExp(escapeRegex(raw), 'i');
    const prefixPattern = new RegExp(`^${escapeRegex(raw)}`, 'i');

    const matches = await User.find({ username: pattern })
      .select('username fullName topMovies playlists')
      .limit(20)
      .lean();

    const sorted = matches
      .sort((a, b) => {
        const aStarts = prefixPattern.test(a.username) ? 0 : 1;
        const bStarts = prefixPattern.test(b.username) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return a.username.localeCompare(b.username);
      })
      .slice(0, 12)
      .map((u) => ({
        username: u.username,
        fullName: u.fullName,
        topCount: Array.isArray(u.topMovies) ? u.topMovies.length : 0,
        publicPlaylistCount: Array.isArray(u.playlists)
          ? u.playlists.filter((p) => p.isPublic !== false).length
          : 0,
      }));

    res.json({ users: sorted });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while searching users' });
  }
});

// 11. Public user profile lookup (shows Top 3 + ONLY public playlists)
app.get('/api/users/:username', async (req, res) => {
  try {
    const rawUsername = typeof req.params?.username === 'string'
      ? req.params.username.trim().replace(/^@+/, '')
      : '';

    if (!rawUsername) {
      return res.status(400).json({ error: 'Username is required.' });
    }

    const user = await User.findOne({
      username: new RegExp(`^${escapeRegex(rawUsername)}$`, 'i'),
    }).select('username fullName topMovies playlists');

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const publicPlaylists = (user.playlists || [])
      .filter((p) => p.isPublic !== false)
      .map((p) => ({
        _id: p._id,
        name: p.name,
        isPublic: true,
        items: p.items || [],
        createdAt: p.createdAt,
      }));

    res.json({
      user: {
        username: user.username,
        fullName: user.fullName,
      },
      topMovies: user.topMovies || [],
      playlists: publicPlaylists,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error while loading profile' });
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
