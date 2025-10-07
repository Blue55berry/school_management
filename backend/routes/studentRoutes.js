const express = require('express');
const {
  getStudents, 
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentsByClassAndSection // Import new function
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getStudents)
  .post(createStudent);

router
  .route('/:id')
  .get(getStudent)
  .put(updateStudent)
  .delete(deleteStudent);

router.get('/class/:classId/section/:sectionId', getStudentsByClassAndSection);

module.exports = router;
