console.log('Loading marksRoutes.js');
const express = require('express');
const router = express.Router();
const marksController = require('../controllers/marksController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/upload', upload.single('markSheet'), marksController.uploadMarks);
router.get('/extract/:fileId', marksController.extractMarks);
router.post('/save', marksController.saveMarks);
router.get('/recent', marksController.getRecentSubmissions);
router.get('/by-exam/:examId', marksController.getMarksByExam);

module.exports = router;
