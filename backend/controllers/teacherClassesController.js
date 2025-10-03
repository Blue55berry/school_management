const pool = require('../config/db');

// @desc    Get classes assigned to a teacher
// @route   GET /api/teacher-classes
// @access  Private (Teacher/Admin)
exports.getTeacherClasses = async (req, res) => {
  try {
    let query = '';
    let queryParams = [];
    
    if (req.user.role === 'admin' && req.query.teacherId) {
      // Admin viewing a specific teacher's classes
      query = `
        SELECT 
          tc.id,
          tc.class_id,
          tc.section_id,
          tc.academic_year_id,
          tc.is_class_teacher,
          c.name as class_name,
          s.name as section_name,
          ay.year_name as academic_year,
          (SELECT COUNT(*) FROM students 
           WHERE current_class_id = tc.class_id 
           AND current_section_id = tc.section_id 
           AND status = 'active') as student_count
        FROM teacher_classes tc
        JOIN classes c ON tc.class_id = c.id
        JOIN sections s ON tc.section_id = s.id
        JOIN academic_years ay ON tc.academic_year_id = ay.id
        WHERE tc.teacher_id = ?
        ORDER BY c.name, s.name
      `;
      queryParams = [req.query.teacherId];
    } else {
      // Teacher viewing their own classes
      query = `
        SELECT 
          tc.id,
          tc.class_id,
          tc.section_id,
          tc.academic_year_id,
          tc.is_class_teacher,
          c.name as class_name,
          s.name as section_name,
          ay.year_name as academic_year,
          (SELECT COUNT(*) FROM students 
           WHERE current_class_id = tc.class_id 
           AND current_section_id = tc.section_id 
           AND status = 'active') as student_count
        FROM teacher_classes tc
        JOIN classes c ON tc.class_id = c.id
        JOIN sections s ON tc.section_id = s.id
        JOIN academic_years ay ON tc.academic_year_id = ay.id
        WHERE tc.teacher_id = ?
        ORDER BY c.name, s.name
      `;
      queryParams = [req.user.id];
    }
    
    const [classes] = await pool.query(query, queryParams);
    
    res.status(200).json({
      success: true,
      count: classes.length,
      data: classes
    });
  } catch (error) {
    console.error('Get teacher classes error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Assign class to teacher
// @route   POST /api/teacher-classes
// @access  Private (Admin only)
exports.assignClass = async (req, res) => {
  const { teacherId, classId, sectionId, academicYearId, isClassTeacher } = req.body;
  
  try {
    // Check if teacher exists
    const [teachers] = await pool.query(
      'SELECT id FROM users WHERE id = ? AND role = "staff"',
      [teacherId]
    );
    
    if (teachers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }
    
    // Check if class and section exist
    const [sections] = await pool.query(
      'SELECT s.id FROM sections s JOIN classes c ON s.class_id = c.id WHERE s.id = ? AND c.id = ?',
      [sectionId, classId]
    );
    
    if (sections.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Class or section not found'
      });
    }
    
    // Check if academic year exists
    const [years] = await pool.query(
      'SELECT id FROM academic_years WHERE id = ?',
      [academicYearId]
    );
    
    if (years.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Academic year not found'
      });
    }
    
    // Check if assignment already exists
    const [existingAssignments] = await pool.query(
      `SELECT id FROM teacher_classes 
       WHERE teacher_id = ? AND class_id = ? AND section_id = ? AND academic_year_id = ?`,
      [teacherId, classId, sectionId, academicYearId]
    );
    
    if (existingAssignments.length > 0) {
      // Update existing assignment
      await pool.query(
        'UPDATE teacher_classes SET is_class_teacher = ? WHERE id = ?',
        [isClassTeacher, existingAssignments[0].id]
      );
      
      res.status(200).json({
        success: true,
        message: 'Teacher assignment updated successfully'
      });
    } else {
      // Create new assignment
      await pool.query(
        `INSERT INTO teacher_classes 
         (teacher_id, class_id, section_id, academic_year_id, is_class_teacher)
         VALUES (?, ?, ?, ?, ?)`,
        [teacherId, classId, sectionId, academicYearId, isClassTeacher]
      );
      
      res.status(201).json({
        success: true,
        message: 'Class assigned to teacher successfully'
      });
    }
  } catch (error) {
    console.error('Assign class error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Remove class assignment
// @route   DELETE /api/teacher-classes/:id
// @access  Private (Admin only)
exports.removeAssignment = async (req, res) => {
  const { id } = req.params;
  
  try {
    // Check if assignment exists
    const [assignments] = await pool.query(
      'SELECT id FROM teacher_classes WHERE id = ?',
      [id]
    );
    
    if (assignments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }
    
    // Delete assignment
    await pool.query('DELETE FROM teacher_classes WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Class assignment removed successfully'
    });
  } catch (error) {
    console.error('Remove assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
