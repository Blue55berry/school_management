const express = require('express');
const {
  getStudentCommunications,
  createCommunication,
  updateCommunication,
  getRecentCommunications
} = require('../controllers/communicationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/recent', getRecentCommunications);
router.get('/student/:studentId', getStudentCommunications);
router.post('/', createCommunication);
router.put('/:id', updateCommunication);

module.exports = router;
