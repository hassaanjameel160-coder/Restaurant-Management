const jwt = require('jsonwebtoken');

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'spice_haven_dev_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '60d' }
  );

module.exports = generateToken;
