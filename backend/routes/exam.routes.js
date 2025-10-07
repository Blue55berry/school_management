const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const { protect } = require('../middleware/auth'); // Use your existing auth middleware

// All routes need authentication
router.use(protect);

// Get all exam types
router.get('/types', examController.getExamTypes);

// Get all classes
router.get('/classes', examController.getClasses);

module.exports = router;
