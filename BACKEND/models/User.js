const mongoose = require('mongoose');

const MAX_PLAYLISTS = 6;
const MAX_PLAYLIST_ITEMS = 10;
const MAX_TOP_MOVIES = 3;

const playlistItemSchema = new mongoose.Schema(
  {
    id: { type: mongoose.Schema.Types.Mixed, required: true },
    media_type: { type: String, enum: ['movie', 'tv'], default: 'movie' },
    uid: { type: String, required: true },
    title: { type: String, default: '' },
    name: { type: String },
    poster_path: { type: String, default: null },
    vote_average: { type: Number, default: 0 },
    overview: { type: String, default: '' },
    release_date: { type: String, default: '' },
    addedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const playlistSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 40,
  },
  isPublic: {
    type: Boolean,
    default: true,
  },
  items: {
    type: [playlistItemSchema],
    default: [],
    validate: {
      validator: (arr) => arr.length <= MAX_PLAYLIST_ITEMS,
      message: `Each playlist can hold up to ${MAX_PLAYLIST_ITEMS} titles.`,
    },
  },
  createdAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  topMovies: {
    type: [playlistItemSchema],
    default: [],
    validate: {
      validator: (arr) => arr.length <= MAX_TOP_MOVIES,
      message: `You can only feature up to ${MAX_TOP_MOVIES} titles in your Top ${MAX_TOP_MOVIES}.`,
    },
  },
  playlists: {
    type: [playlistSchema],
    default: [],
    validate: {
      validator: (arr) => arr.length <= MAX_PLAYLISTS,
      message: `You can only create up to ${MAX_PLAYLISTS} playlists.`,
    },
  },
});

module.exports = mongoose.model('User', userSchema);
module.exports.MAX_PLAYLISTS = MAX_PLAYLISTS;
module.exports.MAX_PLAYLIST_ITEMS = MAX_PLAYLIST_ITEMS;
module.exports.MAX_TOP_MOVIES = MAX_TOP_MOVIES;
