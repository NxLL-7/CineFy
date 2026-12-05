const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  watched: { type: Array, default: [] },
  toWatch: { type: Array, default: [] },
  favourites: { type: Array, default: [] }
});

module.exports = mongoose.model('User', userSchema);