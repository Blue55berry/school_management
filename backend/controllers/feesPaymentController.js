// controllers/feePaymentController.js
const pool = require('../config/db');

// @desc    Get student fee details
// @route   GET /api/fee-payments/student/:studentId
// @access  Private (Admin/Staff)
exports.getStudentFeeDetails = async (req, res) => {
  const { studentId } = req.params;
  const { academicYearId } = req.query;
  
  try {
    // Get student details
    const [students] = await pool.query(
      `SELECT s.*, c.name as class_name, sec.name as section_name
       FROM students s 
       LEFT JOIN classes c ON s.current_class_id = c.id
       LEFT JOIN sections sec ON s.current_section_id = sec.id
       WHERE s.id = ?`,
      [studentId]
    );
    
    if (students.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }
    
    const student = students[0];
    
    // Get applicable fee structure
    let query = `
      SELECT fs.*, ft.name as fee_type_name, ft.description as fee_type_description
      FROM fee_structure fs
      JOIN fee_types ft ON fs.fee_type_id = ft.id
      WHERE fs.class_id = ?
    `;
    
    const params = [student.current_class_id];
    
    if (academicYearId) {
      query += ' AND fs.academic_year_id = ?';
      params.push(academicYearId);
    } else {
      // Get current academic year
      const [currentYear] = await pool.query(
        'SELECT id FROM academic_years WHERE is_current = TRUE'
      );
      
      if (currentYear.length > 0) {
        query += ' AND fs.academic_year_id = ?';
        params.push(currentYear[0].id);
      }
    }
    
    const [feeStructure] = await pool.query(query, params);
    
    // Get payments made by the student
    let paymentsQuery = `
      SELECT fp.*, ft.name as fee_type_name, u.fullName as collector_name
      FROM fee_payments fp
      JOIN fee_types ft ON fp.fee_type_id = ft.id
      JOIN users u ON fp.collected_by = u.id
      WHERE fp.student_id = ?
    `;
    
    const paymentParams = [studentId];
    
    if (academicYearId) {
      paymentsQuery += ' AND fp.academic_year_id = ?';
      paymentParams.push(academicYearId);
    } else if (currentYear && currentYear.length > 0) {
      paymentsQuery += ' AND fp.academic_year_id = ?';
      paymentParams.push(currentYear[0].id);
    }
    
    paymentsQuery += ' ORDER BY fp.payment_date DESC';
    
    const [payments] = await pool.query(paymentsQuery, paymentParams);
    
    // Get discount information
    let discountsQuery = `
      SELECT fd.*, ft.name as fee_type_name, u.fullName as approved_by_name
      FROM fee_discounts fd
      JOIN fee_types ft ON fd.fee_type_id = ft.id
      JOIN users u ON fd.approved_by = u.id
      WHERE fd.student_id = ?
    `;
    
    const discountParams = [studentId];
    
    if (academicYearId) {
      discountsQuery += ' AND fd.academic_year_id = ?';
      discountParams.push(academicYearId);
    } else if (currentYear && currentYear.length > 0) {
      discountsQuery += ' AND fd.academic_year_id = ?';
      discountParams.push(currentYear[0].id);
    }
    
    const [discounts] = await pool.query(discountsQuery, discountParams);
    
    // Calculate fee summary
    const feeSummary = feeStructure.map(fee => {
      // Find applicable discount
      const discount = discounts.find(d => d.fee_type_id === fee.fee_type_id);
      
      // Find payments for this fee type
      const feePayments = payments.filter(p => p.fee_type_id === fee.fee_type_id);
      const totalPaid = feePayments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
      
      // Calculate discount amount
      let discountAmount = 0;
      if (discount) {
        if (discount.discount_amount) {
          discountAmount = parseFloat(discount.discount_amount);
        } else if (discount.discount_percent) {
          discountAmount = (parseFloat(fee.amount) * parseFloat(discount.discount_percent)) / 100;
        }
      }
      
      // Calculate balance
      const netAmount = parseFloat(fee.amount) - discountAmount;
      const balance = netAmount - totalPaid;
      
      return {
        ...fee,
        discount: discount || null,
        discountAmount,
        netAmount,
        paid: totalPaid,
        balance,
        payments: feePayments
      };
    });
    
    res.status(200).json({
      success: true,
      data: {
        student,
        feeStructure,
        payments,
        discounts,
        feeSummary
      }
    });
  } catch (error) {
    console.error('Error fetching student fee details:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Record fee payment
// @route   POST /api/fee-payments
// @access  Private (Admin/Staff)
exports.recordPayment = async (req, res) => {
  const {
    studentId,
    feeTypeId,
    academicYearId,
    amount,
    paymentDate,
    paymentMethod,
    transactionId,
    remarks
  } = req.body;
  
  try {
    // Generate receipt number
    const [lastReceipt] = await pool.query(
      'SELECT receipt_number FROM fee_payments ORDER BY id DESC LIMIT 1'
    );
    
    let receiptNumber;
    if (lastReceipt.length > 0 && lastReceipt[0].receipt_number) {
      const lastNum = parseInt(lastReceipt[0].receipt_number.split('-')[1], 10);
      receiptNumber = `RCPT-${(lastNum + 1).toString().padStart(6, '0')}`;
    } else {
      receiptNumber = 'RCPT-000001';
    }
    
    // Record payment
    const [result] = await pool.query(
      `INSERT INTO fee_payments 
       (student_id, fee_type_id, academic_year_id, amount, payment_date, payment_method,
        transaction_id, receipt_number, remarks, collected_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentId,
        feeTypeId,
        academicYearId,
        amount,
        paymentDate || new Date().toISOString().split('T')[0],
        paymentMethod,
        transactionId || null,
        receiptNumber,
        remarks || null,
        req.user.id
      ]
    );
    
    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: {
        id: result.insertId,
        receiptNumber
      }
    });
  } catch (error) {
    console.error('Error recording payment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Delete payment
// @route   DELETE /api/fee-payments/:id
// @access  Private (Admin only)
exports.deletePayment = async (req, res) => {
  const { id } = req.params;
  
  try {
    await pool.query('DELETE FROM fee_payments WHERE id = ?', [id]);
    
    res.status(200).json({
      success: true,
      message: 'Payment deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get fee payment receipt
// @route   GET /api/fee-payments/:id/receipt
// @access  Private (Admin/Staff)
exports.getPaymentReceipt = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [payments] = await pool.query(
      `SELECT fp.*, 
        s.firstName, s.lastName, s.admission_no,
        c.name as class_name, sec.name as section_name,
        ft.name as fee_type_name,
        u.fullName as collected_by_name
       FROM fee_payments fp
       JOIN students s ON fp.student_id = s.id
       JOIN fee_types ft ON fp.fee_type_id = ft.id
       JOIN users u ON fp.collected_by = u.id
       LEFT JOIN classes c ON s.current_class_id = c.id
       LEFT JOIN sections sec ON s.current_section_id = sec.id
       WHERE fp.id = ?`,
      [id]
    );
    
    if (payments.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: payments[0]
    });
  } catch (error) {
    console.error('Error fetching payment receipt:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
