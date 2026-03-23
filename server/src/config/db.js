const mongoose = require('mongoose');

async function connectDb() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('Missing MONGO_URI in environment');

  // Mongoose 9 uses unified topology by default.
  await mongoose.connect(uri);
  mongoose.set('strictQuery', true);
}

module.exports = { connectDb };

