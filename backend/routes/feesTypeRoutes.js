// routes/feeTypeRoutes.js
const express = require('express');
const {
  getFeeTypes,
  createFeeType,
  updateFeeType,
  deleteFeeType
} = require('../controllers/feesTypeController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getFeeTypes)
  .post(authorize('admin'), createFeeType);

router.route('/:id')
  .put(authorize('admin'), updateFeeType)
  .delete(authorize('admin'), deleteFeeType);

module.exports = router;
