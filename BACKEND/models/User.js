const mongoose = require('mongoose');

const MAX_PLAYLISTS = 6;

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
  items: {
    type: [playlistItemSchema],
    default: [],
  },
  createdAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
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
