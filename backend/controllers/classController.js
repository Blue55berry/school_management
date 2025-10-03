const pool = require('../config/db');

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private
exports.getClasses = async (req, res) => {
  try {
    const [classes] = await pool.query('SELECT * FROM classes ORDER BY name');
    res.status(200).json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Get classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all sections
// @route   GET /api/sections
// @access  Private
exports.getSections = async (req, res) => {
  try {
    const [sections] = await pool.query('SELECT * FROM sections ORDER BY name');
    res.status(200).json({
      success: true,
      count: sections.length,
      data: sections
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get a single class and section by IDs
// @route   GET /api/classes/:classId/sections/:sectionId
// @access  Private
exports.getClassAndSection = async (req, res) => {
  try {
    const { classId, sectionId } = req.params;
    const [classInfo] = await pool.query(
      `SELECT c.id as class_id, c.name as class_name, s.id as section_id, s.name as section_name
       FROM classes c
       JOIN sections s ON c.id = s.class_id
       WHERE c.id = ? AND s.id = ?`,
      [classId, sectionId]
    );

    if (classInfo.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Class or Section not found'
      });
    }

    res.status(200).json({
      success: true,
      data: classInfo[0]
    });
  } catch (error) {
    console.error('Get class and section error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
