
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const path = require("path");

const app = express();

// Security and middleware
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Authentication routes
app.use("/api/auth", require("./routes/auth"));

// Project routes
app.use("/api/projects", require("./routes/projects"));

// Test API endpoint
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "Architect website server is running!"
    });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Successfully connected to MongoDB!");

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    });

    
