const jwt = require('jsonwebtoken');

const getExpiresIn = () => {
  const raw = String(process.env.JWT_EXPIRES_IN || '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim();
  return raw || '60d';
};

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'spice_haven_dev_secret',
    { expiresIn: getExpiresIn() }
  );

module.exports = generateToken;
