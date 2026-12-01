const mongoose = require("mongoose");

async function connectDB() {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("MONGO_URI is not set. Configure backend/.env.");
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
    return mongoose.connection;
}

function databaseStatus() {
    const states = ["disconnected", "connected", "connecting", "disconnecting"];
    return {
        connected: mongoose.connection.readyState === 1,
        state: states[mongoose.connection.readyState] || "unknown",
        database: mongoose.connection.readyState === 1 ? mongoose.connection.name : null,
    };
}

function requireDatabase(req, res, next) {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ message: "Database is not connected. Check the backend MongoDB connection." });
    }
    next();
}

module.exports = { connectDB, databaseStatus, requireDatabase };
