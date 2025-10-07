const pool = require('../config/db');

// @desc    Get attendance by date and class
// @route   GET /api/attendance/:classId/:sectionId/:date
// @access  Private (Teacher/Admin)
exports.getAttendanceByDate = async (req, res) => {
  const { classId, sectionId, date } = req.params;
  
  try {
    // Check if user has access to this class (admin or assigned teacher)
    if (req.user.role !== 'admin') {
      const [teacherAssignment] = await pool.query(
        `SELECT * FROM teacher_classes 
         WHERE teacher_id = ? AND class_id = ? AND section_id = ?`,
        [req.user.id, classId, sectionId]
      );
      
      if (teacherAssignment.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to access attendance for this class'
        });
      }
    }
    
    // Get students in class with their attendance status for the specified date
    const [students] = await pool.query(
      `SELECT 
        s.id, s.admission_no, s.firstName, s.lastName, s.gender,
        a.status, a.remarks, a.id as attendance_id
       FROM students s
       LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ?
       WHERE s.current_class_id = ? AND s.current_section_id = ? AND s.status = 'active'
       ORDER BY s.firstName, s.lastName`,
      [date, classId, sectionId]
    );
    
    res.status(200).json({
      success: true,
      data: students
    });
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Mark attendance
// @route   POST /api/attendance
// @access  Private (Teacher/Admin)
exports.markAttendance = async (req, res) => {
  const { studentId, classId, sectionId, date, status, remarks } = req.body;
  
  try {
    // Check if user has access to this class (admin or assigned teacher)
    if (req.user.role !== 'admin') {
      const [teacherAssignment] = await pool.query(
        `SELECT * FROM teacher_classes 
         WHERE teacher_id = ? AND class_id = ? AND section_id = ?`,
        [req.user.id, classId, sectionId]
      );
      
      if (teacherAssignment.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to mark attendance for this class'
        });
      }
    }
    
    // Check if attendance already exists for this student on this date
    const [existingAttendance] = await pool.query(
      'SELECT id FROM attendance WHERE student_id = ? AND date = ?',
      [studentId, date]
    );
    
    if (existingAttendance.length > 0) {
      // Update existing attendance
      await pool.query(
        `UPDATE attendance 
         SET status = ?, remarks = ?, marked_by = ?, updated_at = NOW()
         WHERE id = ?`,
        [status, remarks, req.user.id, existingAttendance[0].id]
      );
      
      res.status(200).json({
        success: true,
        message: 'Attendance updated successfully'
      });
    } else {
      // Create new attendance record
      await pool.query(
        `INSERT INTO attendance 
         (student_id, class_id, section_id, date, status, remarks, marked_by) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [studentId, classId, sectionId, date, status, remarks, req.user.id]
      );
      
      res.status(201).json({
        success: true,
        message: 'Attendance marked successfully'
      });
    }
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Mark bulk attendance
// @route   POST /api/attendance/bulk
// @access  Private (Teacher/Admin)
exports.markBulkAttendance = async (req, res) => {
  const { classId, sectionId, date, attendanceData } = req.body;
  
  try {
    // Check if user has access to this class (admin or assigned teacher)
    if (req.user.role !== 'admin') {
      const [teacherAssignment] = await pool.query(
        `SELECT * FROM teacher_classes 
         WHERE teacher_id = ? AND class_id = ? AND section_id = ?`,
        [req.user.id, classId, sectionId]
      );
      
      if (teacherAssignment.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to mark attendance for this class'
        });
      }
    }
    
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      for (const record of attendanceData) {
        const { studentId, status, remarks } = record;
        
        // Check if attendance already exists for this student on this date
        const [existingAttendance] = await connection.query(
          'SELECT id FROM attendance WHERE student_id = ? AND date = ?',
          [studentId, date]
        );
        
        if (existingAttendance.length > 0) {
          // Update existing attendance
          await connection.query(
            `UPDATE attendance 
             SET status = ?, remarks = ?, marked_by = ?, updated_at = NOW()
             WHERE id = ?`,
            [status, remarks, req.user.id, existingAttendance[0].id]
          );
        } else {
          // Create new attendance record
          await connection.query(
            `INSERT INTO attendance 
             (student_id, class_id, section_id, date, status, remarks, marked_by) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [studentId, classId, sectionId, date, status, remarks, req.user.id]
          );
        }
      }
      
      await connection.commit();
      
      res.status(200).json({
        success: true,
        message: 'Bulk attendance recorded successfully'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Bulk attendance error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get attendance report for a student
// @route   GET /api/attendance/student/:studentId
// @access  Private (Teacher/Admin/Parent)
exports.getStudentAttendance = async (req, res) => {
  const { studentId } = req.params;
  const { month, year } = req.query;
  
  try {
    let query = `
      SELECT 
        a.date, a.status, a.remarks, 
        u.fullName as marked_by_name,
        c.name as class_name,
        s.name as section_name
      FROM attendance a
      JOIN users u ON a.marked_by = u.id
      JOIN classes c ON a.class_id = c.id
      JOIN sections s ON a.section_id = s.id
      WHERE a.student_id = ?
    `;
    
    const queryParams = [studentId];
    
    // Add date filtering if month and year are provided
    if (month && year) {
      query += ' AND MONTH(a.date) = ? AND YEAR(a.date) = ?';
      queryParams.push(month, year);
    }
    
    query += ' ORDER BY a.date DESC';
    
    const [attendanceRecords] = await pool.query(query, queryParams);
    
    // Get attendance statistics
    const [stats] = await pool.query(`
      SELECT 
        COUNT(*) as total_days,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days,
        SUM(CASE WHEN status = 'half_day' THEN 1 ELSE 0 END) as half_days,
        SUM(CASE WHEN status = 'excused' THEN 1 ELSE 0 END) as excused_days
      FROM attendance
      WHERE student_id = ?
    `, [studentId]);
    
    res.status(200).json({
      success: true,
      data: attendanceRecords,
      stats: stats[0]
    });
  } catch (error) {
    console.error('Get student attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get attendance summary for today
// @route   GET /api/attendance/summary/:date
// @access  Private (Admin/Teacher)
exports.getAttendanceSummary = async (req, res) => {
  const { date } = req.params;
  const { classId, sectionId } = req.query;
  
  try {
    let query = `
      SELECT 
        COUNT(DISTINCT s.id) as total_students,
        COUNT(DISTINCT CASE WHEN a.status = 'present' THEN s.id END) as present_count,
        COUNT(DISTINCT CASE WHEN a.status = 'absent' THEN s.id END) as absent_count,
        COUNT(DISTINCT CASE WHEN a.status = 'late' THEN s.id END) as late_count,
        COUNT(DISTINCT CASE WHEN a.status = 'half_day' THEN s.id END) as half_day_count,
        COUNT(DISTINCT CASE WHEN a.status = 'excused' THEN s.id END) as excused_count
      FROM students s
      LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ?
      WHERE s.status = 'active'
    `;
    
    const queryParams = [date];
    
    // Filter by class and section if provided
    if (classId && sectionId) {
      query += ' AND s.current_class_id = ? AND s.current_section_id = ?';
      queryParams.push(classId, sectionId);
    } else if (req.user.role === 'staff') {
      // For staff, only show their assigned classes
      query = `
        SELECT 
          COUNT(DISTINCT s.id) as total_students,
          COUNT(DISTINCT CASE WHEN a.status = 'present' THEN s.id END) as present_count,
          COUNT(DISTINCT CASE WHEN a.status = 'absent' THEN s.id END) as absent_count,
          COUNT(DISTINCT CASE WHEN a.status = 'late' THEN s.id END) as late_count,
          COUNT(DISTINCT CASE WHEN a.status = 'half_day' THEN s.id END) as half_day_count,
          COUNT(DISTINCT CASE WHEN a.status = 'excused' THEN s.id END) as excused_count
        FROM students s
        LEFT JOIN attendance a ON s.id = a.student_id AND a.date = ?
        JOIN teacher_classes tc ON s.current_class_id = tc.class_id 
                               AND s.current_section_id = tc.section_id
        WHERE s.status = 'active' AND tc.teacher_id = ?
      `;
      queryParams.push(req.user.id);
    }
    
    const [summary] = await pool.query(query, queryParams);
    
    res.status(200).json({
      success: true,
      ...summary[0]
    });
  } catch (error) {
    console.error('Attendance summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

exports.getAttendanceSummaryByMonth = async (req, res) => {
  const { month, year, classId, sectionId } = req.query;

  try {
    let query = `
      SELECT 
        c.name as class_name,
        s.name as section_name,
        COUNT(DISTINCT st.id) as total_students,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_days,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_days,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_days,
        SUM(CASE WHEN a.status = 'half_day' THEN 1 ELSE 0 END) as half_days,
        SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused_days
      FROM students st
      LEFT JOIN attendance a ON st.id = a.student_id AND MONTH(a.date) = ? AND YEAR(a.date) = ?
      JOIN classes c ON st.current_class_id = c.id
      JOIN sections s ON st.current_section_id = s.id
      WHERE st.status = 'active'
    `;

    const queryParams = [month, year];

    if (classId) {
      query += ' AND st.current_class_id = ?';
      queryParams.push(classId);
    }

    if (sectionId) {
      query += ' AND st.current_section_id = ?';
      queryParams.push(sectionId);
    }

    query += ' GROUP BY c.name, s.name ORDER BY c.name, s.name';

    const [summary] = await pool.query(query, queryParams);

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Attendance summary by month error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
