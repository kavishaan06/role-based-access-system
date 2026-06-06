const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['admin', 'user1', 'user2', 'user3', 'user4'],
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
