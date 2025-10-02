const express = require('express');
const {
  getUsers,
  createUser,
  updateUser,
  resetPassword
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router
  .route('/')
  .get(getUsers)
  .post(createUser);

router
  .route('/:id')
  .put(updateUser);

router
  .route('/:id/reset-password')
  .put(resetPassword);

module.exports = router;
