const mongoose = require('mongoose');

// Connect the application to MongoDB Atlas
async function connectDB() {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
}

module.exports = connectDB;