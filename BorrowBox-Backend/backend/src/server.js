require('dotenv').config(); // must run before anything reads process.env

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const start = async () => {
  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set. Copy .env.example to .env and set a long random value.');
    process.exit(1);
  }
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`BorrowBox API listening on http://localhost:${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
