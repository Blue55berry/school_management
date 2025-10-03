const express = require('express');
const { 
  login, 
  getMe, 
  resetPassword, 
  changePassword, 
  register 
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.post('/register', register);
router.get('/me', protect, getMe);
router.post('/reset-password', protect, authorize('admin', 'staff'), resetPassword);
router.put('/change-password', protect, changePassword);

module.exports = router;
