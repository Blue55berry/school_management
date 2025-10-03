const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

// Load env vars
dotenv.config({ path: "./.env" });

// Create Express app
const app = express();

// Body parser
app.use(express.json());

// Additional routes for enhanced features
const attendanceRoutes = require("./routes/attendanceRoutes");
const communicationRoutes = require("./routes/communicationRoutes");
const teacherClassesRoutes = require("./routes/teacherClassesRoutes");

// Mount additional routes
app.use("/api/attendance", attendanceRoutes);
app.use("/api/communications", communicationRoutes);
app.use("/api/teacher-classes", teacherClassesRoutes);

// Enable CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Health check endpoint in server.js
app.get("/api/health-check", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Set static folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Create uploads directory if it doesn't exist
if (!fs.existsSync("./uploads")) {
  fs.mkdirSync("./uploads");
}

// Import route files
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const userRoutes = require("./routes/userRoutes");
const classRoutes = require("./routes/classRoutes");

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/classes", classRoutes);

// Error handling middleware
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    success: false,
    message: "Server error",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

const PORT = process.env.PORT || 5000;

// Import after creating the controllers
const { createInitialAdmin } = require("./controllers/authController");

// Start server
const startServer = async () => {
  try {
    // Try to create initial admin user
    await createInitialAdmin();

    // Start the server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server properly:", err);

    // Start server anyway
    app.listen(PORT, () => {
      console.log(
        `Server running on port ${PORT} (with initialization errors)`
      );
    });
  }
};

// Run the server
startServer();
