const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const router = express.Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Determine token expiration based on role
    let expiresIn = '5m'; // default to 5 minutes for user2, user3, user4
    if (user.role === 'admin') {
      expiresIn = '24h'; // unlimited/1 day for admin
    } else if (user.role === 'user1') {
      expiresIn = '10m'; // 10 minutes for user1
    }

    // Generate token
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn }
    );

    res.json({
      _id: user._id,
      username: user.username,
      role: user.role,
      token,
      expiresIn // Sending the duration to frontend for the timer display
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
