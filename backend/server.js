console.log('Executing new server.js file');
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

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import route files
const attendanceRoutes = require("./routes/attendanceRoutes");
const communicationRoutes = require("./routes/communicationRoutes");
const teacherClassesRoutes = require("./routes/teacherClassesRoutes");
const feePaymentRoutes = require("./routes/feePaymentRoutes");
const feesStructureRoutes = require("./routes/feesStructureRoutes");
const feesTypeRoutes = require("./routes/feesTypeRoutes");
const feesDiscountRoutes = require("./routes/feesDiscountRoutes");
const examRoutes = require("./routes/exam.routes");
const smsRoutes = require("./routes/sms.routes");
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const userRoutes = require("./routes/userRoutes");
const classRoutes = require("./routes/classRoutes");
const marksRoutes = require("./routes/marksRoutes");


// Mount routes
app.use("/api/attendance", attendanceRoutes);
app.use("/api/communications", communicationRoutes);
app.use("/api/teacher-classes", teacherClassesRoutes);
app.use("/api/fee-payments", feePaymentRoutes);
app.use("/api/fee-structures", feesStructureRoutes);
app.use("/api/fee-types", feesTypeRoutes);
app.use("/api/fee-discounts", feesDiscountRoutes);
app.use("/api/exams", examRoutes);
app.use("/api/sms", smsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/marks", marksRoutes);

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