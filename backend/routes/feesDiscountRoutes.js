const express = require('express');
const {
  addDiscount,
  removeDiscount
} = require('../controllers/feesDiscountController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.route('/')
  .post(addDiscount);

router.route('/:id')
  .delete(removeDiscount);

module.exports = router;
