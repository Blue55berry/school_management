// routes/feeStructureRoutes.js
const express = require('express');
const {
  getFeeStructureByClass,
  createFeeStructure,
  deleteFeeStructure
} = require('../controllers/feesStructureController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/class/:classId')
  .get(getFeeStructureByClass);

router.route('/')
  .post(authorize('admin'), createFeeStructure);

router.route('/:id')
  .delete(authorize('admin'), deleteFeeStructure);

module.exports = router;
