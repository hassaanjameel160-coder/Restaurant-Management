const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const connectDB = require('../src/config/db');
const app = require('../src/app');
const { ensureInitialSeed } = require('../src/seed/seedData');

let initPromise = null;

const initApp = async () => {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await ensureInitialSeed();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
};

module.exports = async (req, res) => {
  try {
    await initApp();
    return app(req, res);
  } catch (err) {
    console.error('[ServerlessInitError]', err.message);
    return res.status(500).json({ message: 'Database connection failed. Check server configuration.' });
  }
};
