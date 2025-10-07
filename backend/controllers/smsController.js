const SMSModel = require('../models/SMSModel');
const ExamModel = require('../models/ExamModel');
const SMSService = require('../services/smsService');

// Get eligible students for SMS notifications
exports.getEligibleStudents = async (req, res) => {
  try {
    const { examId, classId } = req.query;
    
    if (!examId) {
      return res.status(400).json({
        success: false,
        message: "Exam ID is required"
      });
    }
    
    const students = await SMSModel.getEligibleStudents(examId, classId || null);
    
    res.status(200).json({
      success: true,
      count: students.length,
      students: students
    });
  } catch (err) {
    console.error('Error retrieving eligible students:', err);
    res.status(500).json({
      success: false,
      message: err.message || "An error occurred while retrieving students"
    });
  }
};

// Preview SMS messages
exports.previewSMS = async (req, res) => {
  try {
    const { examId, classId } = req.query;
    
    if (!examId) {
      return res.status(400).json({
        success: false,
        message: "Exam ID is required"
      });
    }
    
    const exam = await ExamModel.getExamById(examId);
    const students = await SMSModel.getEligibleStudents(examId, classId || null);
    
    const studentsWithPhone = [];
    const studentsNoPhone = [];
    const sampleMessages = [];
    let sampleCount = 0;
    
    for (const student of students) {
      if (!student.parent_phone) {
        studentsNoPhone.push(student);
        continue;
      }
      
      studentsWithPhone.push(student);
      
      // Generate up to 3 sample messages
      if (sampleCount < 3) {
        const results = await SMSModel.getStudentResults(student.id, examId);
        
        // Calculate total and percentage
        let totalMarks = 0;
        let totalObtained = 0;
        let resultText = "";
        
        for (const subject of results) {
          totalObtained += parseFloat(subject.marks_obtained);
          totalMarks += parseFloat(subject.total_marks);
          resultText += `${subject.subject}: ${subject.marks_obtained}/${subject.total_marks}, `;
        }
        
        resultText = resultText.slice(0, -2);
        const percentage = totalMarks > 0 ? ((totalObtained / totalMarks) * 100).toFixed(2) : 0;
        
        // Sample message
        const message = `Dear Parent, Your child ${student.name} (Roll #${student.roll_number}, ${student.class_name}) has scored ${totalObtained}/${totalMarks} (${percentage}%) in ${exam.name} exam. Subject-wise: ${resultText}`;
        
        sampleMessages.push({
          phone: student.parent_phone,
          message: message
        });
        
        sampleCount++;
      }
    }
    
    res.status(200).json({
      success: true,
      count: studentsWithPhone.length,
      samples: sampleMessages,
      no_phone: studentsNoPhone
    });
  } catch (err) {
    console.error('Error generating SMS preview:', err);
    res.status(500).json({
      success: false,
      message: err.message || "An error occurred while generating preview"
    });
  }
};

// Send SMS messages
exports.sendResultsSMS = async (req, res) => {
  try {
    const { examId, classId } = req.body;
    const userId = req.user.id; // From auth middleware
    
    if (!examId) {
      return res.status(400).json({
        success: false,
        message: "Exam ID is required"
      });
    }
    
    const exam = await ExamModel.getExamById(examId);
    const students = await SMSModel.getEligibleStudents(examId, classId || null);
    
    let sentCount = 0;
    let failedCount = 0;
    
    for (const student of students) {
      if (!student.parent_phone) {
        continue;
      }
      
      const results = await SMSModel.getStudentResults(student.id, examId);
      
      // Calculate total and percentage
      let totalMarks = 0;
      let totalObtained = 0;
      let resultText = "";
      
      for (const subject of results) {
        totalObtained += parseFloat(subject.marks_obtained);
        totalMarks += parseFloat(subject.total_marks);
        resultText += `${subject.subject}: ${subject.marks_obtained}/${subject.total_marks}, `;
      }
      
      resultText = resultText.slice(0, -2);
      const percentage = totalMarks > 0 ? ((totalObtained / totalMarks) * 100).toFixed(2) : 0;
      
      // Compose message
      const message = `Dear Parent, Your child ${student.name} (Roll #${student.roll_number}, ${student.class_name}) has scored ${totalObtained}/${totalMarks} (${percentage}%) in ${exam.name} exam. Subject-wise: ${resultText}`;
      
      // Send SMS
      const smsResponse = await SMSService.sendSMS(student.parent_phone, message);
      
      // Log SMS
      await SMSModel.logSMS(student.id, student.parent_phone, message, smsResponse.status, userId);
      
      if (smsResponse.status === 'Sent') {
        sentCount++;
      } else {
        failedCount++;
      }
    }
    
    res.status(200).json({
      success: true,
      message: "SMS sent successfully",
      sent: sentCount,
      failed: failedCount
    });
  } catch (err) {
    console.error('Error sending SMS:', err);
    res.status(500).json({
      success: false,
      message: err.message || "An error occurred while sending SMS"
    });
  }
};

// Get SMS logs
exports.getSMSLogs = async (req, res) => {
  try {
    const { page = 1, limit = 25, date, examId, status } = req.query;
    
    const filters = {
      date: date || null,
      examId: examId || null,
      status: status || null
    };
    
    const pagination = {
      page: parseInt(page),
      limit: parseInt(limit)
    };
    
    const logs = await SMSModel.getLogs(filters, pagination.page, pagination.limit);
    
    res.status(200).json({
      success: true,
      ...logs
    });
  } catch (err) {
    console.error('Error retrieving SMS logs:', err);
    res.status(500).json({
      success: false,
      message: err.message || "An error occurred while retrieving logs"
    });
  }
};
