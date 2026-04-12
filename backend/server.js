const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes (ONLY ONCE)
const authRoutes = require("./routes/authRoutes");
const vendorRoutes = require("./routes/vendorRoutes");
const mlRoutes = require("./routes/mlRoutes");

app.use("/auth", authRoutes);
app.use("/vendor", vendorRoutes);
app.use("/ml", mlRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("API is running...");
});

// DB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected ✅");

        app.listen(process.env.PORT, () => {
            console.log(`Server running on port ${process.env.PORT} 🚀`);
        });
    })
    .catch((err) => console.log(err));