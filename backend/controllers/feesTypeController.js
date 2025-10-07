// controllers/feeTypeController.js
const pool = require('../config/db');

// @desc    Get all fee types
// @route   GET /api/fee-types
// @access  Private (Admin/Staff)
exports.getFeeTypes = async (req, res) => {
  try {
    const [feeTypes] = await pool.query('SELECT * FROM fee_types ORDER BY name');
    res.status(200).json({
      success: true,
      count: feeTypes.length,
      data: feeTypes
    });
  } catch (error) {
    console.error('Error fetching fee types:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create a new fee type
// @route   POST /api/fee-types
// @access  Private (Admin only)
exports.createFeeType = async (req, res) => {
  const { name, description, is_recurring } = req.body;
  
  try {
    const [result] = await pool.query(
      'INSERT INTO fee_types (name, description, is_recurring) VALUES (?, ?, ?)',
      [name, description, is_recurring || false]
    );
    
    res.status(201).json({
      success: true,
      message: 'Fee type created successfully',
      data: { id: result.insertId }
    });
  } catch (error) {
    console.error('Error creating fee type:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update a fee type
// @route   PUT /api/fee-types/:id
// @access  Private (Admin only)
exports.updateFeeType = async (req, res) => {
  const { id } = req.params;
  const { name, description, is_recurring } = req.body;
  
  try {
    await pool.query(
      'UPDATE fee_types SET name = ?, description = ?, is_recurring = ? WHERE id = ?',
      [name, description, is_recurring || false, id]
    );
    
    res.status(200).json({
      success: true,
      message: 'Fee type updated successfully'
    });
  } catch (error) {
    console.error('Error updating fee type:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete a fee type
// @route   DELETE /api/fee-types/:id
// @access  Private (Admin only)
exports.deleteFeeType = async (req, res) => {
  const { id } = req.params;
  
  try {
    // Check if fee type is in use
    const [inUse] = await pool.query('SELECT id FROM fee_structure WHERE fee_type_id = ?', [id]);
    
    if (inUse.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete fee type that is in use by fee structures'
      });
    }
    
    await pool.query('DELETE FROM fee_types WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Fee type deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting fee type:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
