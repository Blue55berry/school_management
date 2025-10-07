const ExamModel = require('../models/ExamModel');

// Get all exam types
exports.getExamTypes = async (req, res) => {
  try {
    const examTypes = await ExamModel.getExamTypes();
    res.status(200).json({
      success: true,
      data: examTypes
    });
  } catch (err) {
    console.error('Error retrieving exam types:', err);
    res.status(500).json({
      success: false,
      message: err.message || "An error occurred while retrieving exam types"
    });
  }
};

// Get all classes
exports.getClasses = async (req, res) => {
  try {
    const classes = await ExamModel.getClasses();
    res.status(200).json({
      success: true,
      data: classes
    });
  } catch (err) {
    console.error('Error retrieving classes:', err);
    res.status(500).json({
      success: false,
      message: err.message || "An error occurred while retrieving classes"
    });
  }
};
