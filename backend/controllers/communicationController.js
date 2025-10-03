const pool = require('../config/db');

// @desc    Get communication logs for a student
// @route   GET /api/communications/student/:studentId
// @access  Private (Teacher/Admin)
exports.getStudentCommunications = async (req, res) => {
  const { studentId } = req.params;
  
  try {
    const [communications] = await pool.query(
      `SELECT c.*, 
        u.fullName as initiator_name,
        p.name as parent_name, 
        p.relation as parent_relation
       FROM parent_communications c
       JOIN users u ON c.initiated_by = u.id
       LEFT JOIN parents p ON c.parent_id = p.id
       WHERE c.student_id = ?
       ORDER BY c.communication_date DESC`,
      [studentId]
    );
    
    res.status(200).json({
      success: true,
      data: communications
    });
  } catch (error) {
    console.error('Get communications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new communication log
// @route   POST /api/communications
// @access  Private (Teacher/Admin)
exports.createCommunication = async (req, res) => {
  const { 
    studentId, 
    parentId, 
    communicationType, 
    subject, 
    message, 
    communicationDate,
    status 
  } = req.body;
  
  try {
    // Check if student exists
    const [students] = await pool.query(
      'SELECT id FROM students WHERE id = ?',
      [studentId]
    );
    
    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    // Create new communication log
    const [result] = await pool.query(
      `INSERT INTO parent_communications 
       (student_id, parent_id, communication_type, subject, message, 
        communication_date, initiated_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId, 
        parentId, 
        communicationType, 
        subject, 
        message, 
        communicationDate || new Date(),
        req.user.id,
        status || 'completed'
      ]
    );
    
    res.status(201).json({
      success: true,
      data: {
        id: result.insertId
      },
      message: 'Communication log created successfully'
    });
  } catch (error) {
    console.error('Create communication error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update communication log
// @route   PUT /api/communications/:id
// @access  Private (Teacher/Admin)
exports.updateCommunication = async (req, res) => {
  const { id } = req.params;
  const { 
    communicationType, 
    subject, 
    message, 
    communicationDate,
    status 
  } = req.body;
  
  try {
    // Check if communication log exists
    const [communications] = await pool.query(
      'SELECT * FROM parent_communications WHERE id = ?',
      [id]
    );
    
    if (communications.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Communication log not found'
      });
    }
    
    // Update communication log
    await pool.query(
      `UPDATE parent_communications 
       SET communication_type = ?, subject = ?, message = ?, 
           communication_date = ?, status = ?, updated_at = NOW()
       WHERE id = ?`,
      [
        communicationType, 
        subject, 
        message, 
        communicationDate,
        status,
        id
      ]
    );
    
    res.status(200).json({
      success: true,
      message: 'Communication log updated successfully'
    });
  } catch (error) {
    console.error('Update communication error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get recent communications
// @route   GET /api/communications/recent
// @access  Private (Teacher/Admin)
exports.getRecentCommunications = async (req, res) => {
  try {
    let query = `
      SELECT 
        c.*,
        u.fullName as initiator_name,
        p.name as parent_name,
        p.relation as parent_relation,
        s.firstName as student_first_name,
        s.lastName as student_last_name,
        CONCAT(s.firstName, ' ', s.lastName) as student_name
      FROM parent_communications c
      JOIN users u ON c.initiated_by = u.id
      LEFT JOIN parents p ON c.parent_id = p.id
      JOIN students s ON c.student_id = s.id
    `;
    
    // For staff, only show communications for their students
    if (req.user.role === 'staff') {
      query += `
        JOIN teacher_classes tc ON s.current_class_id = tc.class_id 
                              AND s.current_section_id = tc.section_id
        WHERE tc.teacher_id = ?
      `;
      query += ' ORDER BY c.communication_date DESC LIMIT 10';
      
      const [communications] = await pool.query(query, [req.user.id]);
      
      res.status(200).json({
        success: true,
        data: communications
      });
    } else {
      // For admin, show all recent communications
      query += ' ORDER BY c.communication_date DESC LIMIT 10';
      
      const [communications] = await pool.query(query);
      
      res.status(200).json({
        success: true,
        data: communications
      });
    }
  } catch (error) {
    console.error('Get recent communications error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
