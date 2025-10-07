const express = require('express');
const {
  getAttendanceByDate,
  markAttendance,
  markBulkAttendance,
  getStudentAttendance,
  getAttendanceSummary,
  getAttendanceSummaryByMonth
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/summary-by-month', getAttendanceSummaryByMonth);
router.get('/summary/:date', getAttendanceSummary);
router.get('/student/:studentId', getStudentAttendance);
router.get('/:classId/:sectionId/:date', getAttendanceByDate);
router.post('/', markAttendance);
router.post('/bulk', markBulkAttendance);

module.exports = router;
