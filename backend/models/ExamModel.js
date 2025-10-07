const db = require('../config/db');

class ExamModel {
  // Get all exam types
  static async getExamTypes() {
    try {
      const [rows] = await db.query(
        "SELECT id, name, academic_year FROM exam_types ORDER BY name"
      );
      return rows;
    } catch (error) {
      console.error('Error fetching exam types:', error);
      throw new Error('Failed to retrieve exam types');
    }
  }
  
  // Get exam by ID
  static async getExamById(id) {
    try {
      const [rows] = await db.query(
        "SELECT id, name, academic_year FROM exam_types WHERE id = ?",
        [id]
      );
      
      if (rows.length === 0) {
        throw new Error('Exam not found');
      }
      
      return rows[0];
    } catch (error) {
      console.error('Error fetching exam by ID:', error);
      throw new Error('Failed to retrieve exam');
    }
  }
  
  // Get all classes
  static async getClasses() {
    try {
      const [rows] = await db.query("SELECT id, name FROM classes ORDER BY name");
      return rows;
    } catch (error) {
      console.error('Error fetching classes:', error);
      throw new Error('Failed to retrieve classes');
    }
  }
}

module.exports = ExamModel;
