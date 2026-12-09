
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const connectDB = require("./config/db");
const tokenRoutes = require("./routes/tokenRoutes");
const authRoutes = require("./routes/authRoutes");
const queueRoutes = require("./routes/queueRoutes");
const organizationRoutes = require("./routes/organizationRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true
    })
);

// Request middleware
app.use(express.json());
app.use(cookieParser());

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "QUEueless Backend is running!",
        database: "QUEueless"
    });
});

// Authentication API
app.use("/api/auth", authRoutes);

// Token API
app.use("/api/tokens", tokenRoutes);
// Start server
// Queue Management API
app.use("/api/queue", queueRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/services", serviceRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`QUEueless Backend running on http://localhost:${PORT}`);
    });
};

startServer();

