const mongoose = require('mongoose');

const DB_URL = process.env.MONGO_URL

const DB = () => {
  mongoose.connect(DB_URL);
  console.log("Database connected successfully");
}

module.exports = DB;