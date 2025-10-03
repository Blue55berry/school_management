const express = require('express');
const {
  getUsers,
  createUser,
  updateUser,
  resetPassword,
  deleteUser
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'staff'));

router
  .route('/')
  .get(getUsers)
  .post(createUser);

router
  .route('/:id')
  .put(updateUser)
  .delete(deleteUser);

router
  .route('/:id/reset-password')
  .put(resetPassword);

module.exports = router;
