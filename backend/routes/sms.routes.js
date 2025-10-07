const express = require('express');
const router = express.Router();
const smsController = require('../controllers/smsController');
const { protect, authorize } = require('../middleware/auth'); // Use your existing auth middleware

// All routes need authentication
router.use(protect);

// Get eligible students
router.get('/eligible-students', authorize(['admin', 'teacher']), smsController.getEligibleStudents);

// Preview SMS
router.get('/preview', authorize(['admin', 'teacher']), smsController.previewSMS);

// Send SMS
router.post('/send', authorize(['admin', 'teacher']), smsController.sendResultsSMS);

// Get SMS logs
router.get('/logs', authorize(['admin', 'teacher']), smsController.getSMSLogs);

module.exports = router;
