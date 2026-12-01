require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB, databaseStatus, requireDatabase } = require("./config/db");

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const authRoutes = require("./routes/authRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const mlRoutes = require("./routes/mlRoutes");

app.get("/", (req, res) => res.send("API is running. Check /health for service status."));
app.get("/health", (req, res) => {
    const db = databaseStatus();
    res.status(db.connected ? 200 : 503).json({ status: db.connected ? "ok" : "degraded", database: db });
});
app.use("/auth", requireDatabase, authRoutes);
app.use("/vendor", requireDatabase, vendorRoutes);
app.use("/ml", mlRoutes);

app.use((err, req, res, next) => {
    console.error("Request failed:", err.message);
    res.status(500).json({ message: "Unexpected server error" });
});

const server = app.listen(port, () => {
    console.log(`API listening on port ${port}`);
    connectDB()
        .then((connection) => console.log(`MongoDB connected to database "${connection.name}"`))
        .catch((error) => {
            // Do not print connection strings, which may contain credentials.
            console.error(`MongoDB connection failed (${error.name}${error.code ? `, ${error.code}` : ""}).`);
            console.error("Check MONGO_URI, network access, and the MongoDB server/Atlas status.");
        });
});

function shutdown() {
    server.close(() => process.exit(0));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

module.exports = app;
