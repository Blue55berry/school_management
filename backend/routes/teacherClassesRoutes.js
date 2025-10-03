const express = require('express');
const {
  getTeacherClasses,
  assignClass,
  removeAssignment
} = require('../controllers/teacherClassesController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// All users can get their assigned classes
router.get('/', getTeacherClasses);

// Only admins can assign/remove classes
router.post('/', authorize('admin'), assignClass);
router.delete('/:id', authorize('admin'), removeAssignment);

module.exports = router;
