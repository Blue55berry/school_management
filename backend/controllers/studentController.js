const pool = require('../config/db');

// @desc    Get all students
// @route   GET /api/students
// @access  Private
exports.getStudents = async (req, res) => {
  try {
    const [students] = await pool.query(`
      SELECT s.*, 
        c.name as class_name, 
        sec.name as section_name 
      FROM students s
      LEFT JOIN classes c ON s.current_class_id = c.id
      LEFT JOIN sections sec ON s.current_section_id = sec.id
      ORDER BY s.id DESC
    `);
    
    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Private
exports.getStudent = async (req, res) => {
  try {
    // Get student details
    const [students] = await pool.query(`
      SELECT s.*, 
        c.name as class_name, 
        sec.name as section_name 
      FROM students s
      LEFT JOIN classes c ON s.current_class_id = c.id
      LEFT JOIN sections sec ON s.current_section_id = sec.id
      WHERE s.id = ?
    `, [req.params.id]);
    
    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    // Get parent information
    const [parents] = await pool.query(
      'SELECT * FROM parents WHERE student_id = ?',
      [req.params.id]
    );
    
    res.status(200).json({
      success: true,
      data: {
        ...students[0],
        parents
      }
    });
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create new student
// @route   POST /api/students
// @access  Private
exports.createStudent = async (req, res) => {
  const {
    firstName, lastName, dob, gender, blood_group, address, city, state,
    postal_code, country, phone_number, email, admission_date,
    current_class_id, current_section_id, parents
  } = req.body;

  try {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Generate admission number
      const [lastAdmission] = await connection.query(
        'SELECT MAX(CAST(SUBSTRING(admission_no, 5) AS UNSIGNED)) as last_num FROM students WHERE admission_no LIKE ?',
        [`ADM-${new Date().getFullYear()}%`]
      );
      
      const nextNum = (lastAdmission[0].last_num || 0) + 1;
      const admission_no = `ADM-${new Date().getFullYear()}${nextNum.toString().padStart(3, '0')}`;
      
      // Insert student record
      const [student] = await connection.query(`
        INSERT INTO students 
        (admission_no, firstName, lastName, dob, gender, blood_group, address, city, state, 
        postal_code, country, phone_number, email, admission_date, 
        current_class_id, current_section_id) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        admission_no, firstName, lastName, dob, gender, blood_group, address, city, state,
        postal_code, country || 'India', phone_number, email, admission_date,
        current_class_id, current_section_id
      ]);
      
      const studentId = student.insertId;
      
      // Insert parent records
      if (parents && parents.length > 0) {
        for (const parent of parents) {
          await connection.query(`
            INSERT INTO parents 
            (student_id, relation, name, occupation, phone, email, address, is_primary_contact) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            studentId, parent.relation, parent.name, parent.occupation,
            parent.phone, parent.email, parent.address, parent.is_primary_contact || false
          ]);
        }
      }
      
      // Insert enrollment record if academic year exists
      const [years] = await connection.query(
        'SELECT id FROM academic_years WHERE is_current = TRUE'
      );
      
      if (years.length > 0) {
        await connection.query(`
          INSERT INTO enrollments 
          (student_id, class_id, section_id, academic_year_id, enrollment_date) 
          VALUES (?, ?, ?, ?, ?)
        `, [
          studentId, current_class_id, current_section_id, years[0].id, new Date()
        ]);
      }
      
      await connection.commit();
      
      res.status(201).json({
        success: true,
        data: {
          id: studentId,
          admission_no
        },
        message: 'Student added successfully'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private
exports.updateStudent = async (req, res) => {
  const {
    firstName, lastName, dob, gender, blood_group, address, city, state,
    postal_code, country, phone_number, email,
    current_class_id, current_section_id, parents
  } = req.body;

  try {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // Check if student exists
      const [students] = await connection.query(
        'SELECT id FROM students WHERE id = ?',
        [req.params.id]
      );
      
      if (students.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }
      
      // Update student record
      await connection.query(`
        UPDATE students 
        SET firstName = ?, lastName = ?, dob = ?, gender = ?, blood_group = ?,
            address = ?, city = ?, state = ?, postal_code = ?, 
            country = ?, phone_number = ?, email = ?,
            current_class_id = ?, current_section_id = ?
        WHERE id = ?
      `, [
        firstName, lastName, dob, gender, blood_group, address, city, state,
        postal_code, country, phone_number, email,
        current_class_id, current_section_id, req.params.id
      ]);
      
      // Update parent records
      if (parents && parents.length > 0) {
        for (const parent of parents) {
          if (parent.id) {
            // Update existing parent
            await connection.query(`
              UPDATE parents 
              SET relation = ?, name = ?, occupation = ?, phone = ?, 
                  email = ?, address = ?, is_primary_contact = ?
              WHERE id = ? AND student_id = ?
            `, [
              parent.relation, parent.name, parent.occupation, parent.phone,
              parent.email, parent.address, parent.is_primary_contact || false,
              parent.id, req.params.id
            ]);
          } else {
            // Add new parent
            await connection.query(`
              INSERT INTO parents 
              (student_id, relation, name, occupation, phone, email, address, is_primary_contact) 
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, [
              req.params.id, parent.relation, parent.name, parent.occupation,
              parent.phone, parent.email, parent.address, parent.is_primary_contact || false
            ]);
          }
        }
      }
      
      await connection.commit();
      
      res.status(200).json({
        success: true,
        message: 'Student updated successfully'
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Private
exports.deleteStudent = async (req, res) => {
  try {
    // Check if student exists
    const [students] = await pool.query(
      'SELECT id FROM students WHERE id = ?',
      [req.params.id]
    );
    
    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    // Delete student (parents will be deleted via CASCADE)
    await pool.query('DELETE FROM students WHERE id = ?', [req.params.id]);
    
    res.status(200).json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
