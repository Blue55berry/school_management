const db = require('../config/db');

class SMSModel {
  // Get students eligible for SMS notifications (those with parent phone numbers)
  static async getEligibleStudents(examId, classId = null) {
    try {
      let query = `
        SELECT DISTINCT s.id, s.name, s.roll_number, s.parent_phone, c.name AS class_name
        FROM students s
        JOIN exam_results er ON s.id = er.student_id
        JOIN classes c ON s.class_id = c.id
        WHERE er.exam_type_id = ? AND s.parent_phone IS NOT NULL AND s.parent_phone != ''
      `;
      
      const params = [examId];
      
      if (classId) {
        query += " AND s.class_id = ?";
        params.push(classId);
      }
      
      query += " ORDER BY c.name, s.name";
      
      const [students] = await db.query(query, params);
      return students;
    } catch (error) {
      console.error('Error fetching eligible students:', error);
      throw new Error('Failed to retrieve eligible students');
    }
  }
  
  // Get results for a specific student
  static async getStudentResults(studentId, examId) {
    try {
      const query = `
        SELECT sb.name AS subject, er.marks_obtained, er.total_marks
        FROM exam_results er
        JOIN subjects sb ON er.subject_id = sb.id
        WHERE er.student_id = ? AND er.exam_type_id = ?
      `;
      
      const [results] = await db.query(query, [studentId, examId]);
      return results;
    } catch (error) {
      console.error('Error fetching student results:', error);
      throw new Error('Failed to retrieve student results');
    }
  }
  
  // Log SMS in database
  static async logSMS(studentId, phoneNumber, message, status, sentBy) {
    try {
      const query = `
        INSERT INTO sms_logs (student_id, phone_number, message, status, sent_by, sent_at)
        VALUES (?, ?, ?, ?, ?, NOW())
      `;
      
      const [result] = await db.query(query, [
        studentId, 
        phoneNumber, 
        message, 
        status, 
        sentBy
      ]);
      
      return result.insertId;
    } catch (error) {
      console.error('Error logging SMS:', error);
      throw new Error('Failed to log SMS');
    }
  }
  
  // Get SMS logs with filtering and pagination
  static async getLogs(filters = {}, page = 1, limit = 25) {
    try {
      let countQuery = `SELECT COUNT(*) as total FROM sms_logs sl`;
      
      let query = `
        SELECT sl.id, sl.sent_at, s.name as student_name, s.roll_number, 
               c.name as class_name, sl.phone_number, sl.message, sl.status, 
               et.name as exam_name, CONCAT(u.first_name, ' ', u.last_name) as sent_by
        FROM sms_logs sl
        JOIN students s ON sl.student_id = s.id
        JOIN classes c ON s.class_id = c.id
        LEFT JOIN exam_results er ON s.id = er.student_id
        LEFT JOIN exam_types et ON er.exam_type_id = et.id
        LEFT JOIN users u ON sl.sent_by = u.id
      `;
      
      const whereConditions = [];
      const params = [];
      
      if (filters.date) {
        whereConditions.push("DATE(sl.sent_at) = ?");
        params.push(filters.date);
      }
      
      if (filters.examId) {
        whereConditions.push("et.id = ?");
        params.push(filters.examId);
      }
      
      if (filters.status) {
        whereConditions.push("sl.status = ?");
        params.push(filters.status);
      }
      
      if (whereConditions.length > 0) {
        const whereClause = " WHERE " + whereConditions.join(" AND ");
        countQuery += whereClause;
        query += whereClause;
      }
      
      query += ` ORDER BY sl.sent_at DESC LIMIT ?, ?`;
      const offset = (page - 1) * limit;
      
      // Copy params for count query (without pagination)
      const countParams = [...params];
      
      // Add pagination to params for main query
      params.push(offset, parseInt(limit));
      
      // Get total count
      const [countResult] = await db.query(countQuery, countParams);
      const total = countResult[0].total;
      
      // Get paginated results
      const [logs] = await db.query(query, params);
      
      return {
        total,
        page,
        limit,
        logs
      };
    } catch (error) {
      console.error('Error fetching SMS logs:', error);
      throw new Error('Failed to retrieve SMS logs');
    }
  }
}

module.exports = SMSModel;
