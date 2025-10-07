// routes/feePaymentRoutes.js
const express = require('express');
const {
  getStudentFeeDetails,
  recordPayment,
  deletePayment,
  getPaymentReceipt
} = require('../controllers/feesPaymentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/student/:studentId')
  .get(getStudentFeeDetails);

router.route('/')
  .post(recordPayment);

router.route('/:id')
  .delete(authorize('admin'), deletePayment);

router.route('/:id/receipt')
  .get(getPaymentReceipt);

module.exports = router;
