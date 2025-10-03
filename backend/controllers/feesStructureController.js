// controllers/feeStructureController.js
const pool = require('../config/db');

// @desc    Get fee structure by class
// @route   GET /api/fee-structure/class/:classId
// @access  Private (Admin/Staff)
exports.getFeeStructureByClass = async (req, res) => {
  const { classId } = req.params;
  const { academicYearId } = req.query;
  
  try {
    let query = `
      SELECT fs.*, 
        ft.name as fee_type_name, 
        ft.description as fee_type_description,
        c.name as class_name,
        ay.year_name as academic_year
      FROM fee_structure fs
      JOIN fee_types ft ON fs.fee_type_id = ft.id
      JOIN classes c ON fs.class_id = c.id
      JOIN academic_years ay ON fs.academic_year_id = ay.id
      WHERE fs.class_id = ?
    `;
    
    const params = [classId];
    
    if (academicYearId) {
      query += ' AND fs.academic_year_id = ?';
      params.push(academicYearId);
    } else {
      // Get current academic year if not specified
      const [currentYear] = await pool.query(
        'SELECT id FROM academic_years WHERE is_current = TRUE'
      );
      
      if (currentYear.length > 0) {
        query += ' AND fs.academic_year_id = ?';
        params.push(currentYear[0].id);
      }
    }
    
    const [feeStructure] = await pool.query(query, params);
    
    res.status(200).json({
      success: true,
      count: feeStructure.length,
      data: feeStructure
    });
  } catch (error) {
    console.error('Error fetching fee structure:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create or update fee structure
// @route   POST /api/fee-structure
// @access  Private (Admin only)
exports.createFeeStructure = async (req, res) => {
  const { feeTypeId, classId, academicYearId, amount, frequency, dueDay } = req.body;
  
  try {
    // Check if fee structure already exists
    const [existingStructure] = await pool.query(
      `SELECT id FROM fee_structure 
       WHERE fee_type_id = ? AND class_id = ? AND academic_year_id = ? AND frequency = ?`,
      [feeTypeId, classId, academicYearId, frequency]
    );
    
    if (existingStructure.length > 0) {
      // Update existing fee structure
      await pool.query(
        `UPDATE fee_structure 
         SET amount = ?, due_day = ?, updated_at = NOW()
         WHERE id = ?`,
        [amount, dueDay || 10, existingStructure[0].id]
      );
      
      res.status(200).json({
        success: true,
        message: 'Fee structure updated successfully'
      });
    } else {
      // Create new fee structure
      await pool.query(
        `INSERT INTO fee_structure 
         (fee_type_id, class_id, academic_year_id, amount, frequency, due_day)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [feeTypeId, classId, academicYearId, amount, frequency, dueDay || 10]
      );
      
      res.status(201).json({
        success: true,
        message: 'Fee structure created successfully'
      });
    }
  } catch (error) {
    console.error('Error creating fee structure:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete fee structure
// @route   DELETE /api/fee-structure/:id
// @access  Private (Admin only)
exports.deleteFeeStructure = async (req, res) => {
  const { id } = req.params;
  
  try {
    // Check if this fee structure has payments
    const [payments] = await pool.query(
      `SELECT COUNT(*) as count 
       FROM fee_payments fp
       JOIN fee_structure fs ON fp.fee_type_id = fs.fee_type_id AND fp.academic_year_id = fs.academic_year_id
       WHERE fs.id = ?`,
      [id]
    );
    
    if (payments[0].count > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete fee structure with existing payments'
      });
    }
    
    await pool.query('DELETE FROM fee_structure WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Fee structure deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting fee structure:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
