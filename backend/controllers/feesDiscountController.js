// controllers/feeDiscountController.js
const pool = require('../config/db');

// @desc    Add discount for student
// @route   POST /api/fee-discounts
// @access  Private (Admin only)
exports.addDiscount = async (req, res) => {
  const {
    studentId,
    feeTypeId,
    academicYearId,
    discountPercent,
    discountAmount,
    reason
  } = req.body;
  
  try {
    // Validate either percent or amount is provided, not both
    if ((discountPercent && discountAmount) || (!discountPercent && !discountAmount)) {
      return res.status(400).json({
        success: false,
        message: 'Provide either discount percentage or amount, not both or neither'
      });
    }
    
    // Check for existing discount
    const [existingDiscount] = await pool.query(
      `SELECT id FROM fee_discounts 
       WHERE student_id = ? AND fee_type_id = ? AND academic_year_id = ?`,
      [studentId, feeTypeId, academicYearId]
    );
    
    if (existingDiscount.length > 0) {
      // Update existing discount
      await pool.query(
        `UPDATE fee_discounts 
         SET discount_percent = ?, discount_amount = ?, reason = ?, approved_by = ?
         WHERE id = ?`,
        [discountPercent || null, discountAmount || null, reason, req.user.id, existingDiscount[0].id]
      );
      
      res.status(200).json({
        success: true,
        message: 'Discount updated successfully'
      });
    } else {
      // Add new discount
      const [result] = await pool.query(
        `INSERT INTO fee_discounts 
         (student_id, fee_type_id, academic_year_id, discount_percent, discount_amount, reason, approved_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [studentId, feeTypeId, academicYearId, discountPercent || null, discountAmount || null, reason, req.user.id]
      );
      
      res.status(201).json({
        success: true,
        message: 'Discount added successfully',
        data: { id: result.insertId }
      });
    }
  } catch (error) {
    console.error('Error adding discount:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Remove discount
// @route   DELETE /api/fee-discounts/:id
// @access  Private (Admin only)
exports.removeDiscount = async (req, res) => {
  const { id } = req.params;
  
  try {
    await pool.query('DELETE FROM fee_discounts WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Discount removed successfully'
    });
  } catch (error) {
    console.error('Error removing discount:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
