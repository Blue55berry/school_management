// components/Staff/StudentFeeManagement.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  CurrencyDollarIcon,
  PlusIcon,
  DocumentTextIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const StudentFeeManagement = () => {
  const { studentId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [feeData, setFeeData] = useState(null);
  const [academicYears, setAcademicYears] = useState([]);
  const [selectedYear, setSelectedYear] = useState('');
  const [allFeeTypes, setAllFeeTypes] = useState([]); // New state for all fee types
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    feeTypeId: '',
    amount: '',
    paymentMethod: 'cash',
    paymentDate: new Date().toISOString().split('T')[0],
    transactionId: '',
    remarks: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchAcademicYears();
    fetchAllFeeTypes(); // Fetch all fee types
  }, []);

  useEffect(() => {
    if (selectedYear) {
      fetchStudentFeeDetails();
    }
  }, [studentId, selectedYear]);

  const fetchAllFeeTypes = async () => {
    try {
      const res = await api.get('/fee-types');
      setAllFeeTypes(res.data.data);
    } catch (error) {
      console.error('Error fetching all fee types:', error);
      setError('Failed to load all fee types');
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const res = await api.get('/academic-years');
      setAcademicYears(res.data.data);
      
      // Set current academic year as default
      const currentYear = res.data.data.find(year => year.is_current);
      if (currentYear) {
        setSelectedYear(currentYear.id);
      }
    } catch (error) {
      console.error('Error fetching academic years:', error);
      setError('Failed to load academic years');
    }
  };

  const fetchStudentFeeDetails = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const res = await api.get(`/fee-payments/student/${studentId}?academicYearId=${selectedYear}`);
      setStudent(res.data.data.student);
      setFeeData(res.data.data);
    } catch (error) {
      console.error('Error fetching fee details:', error);
      setError('Failed to load student fee details');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openPaymentModal = (feeTypeId, balance) => {
    setPaymentData(prev => ({
      ...prev,
      feeTypeId,
      amount: balance.toFixed(2),
    }));
    setShowPaymentModal(true);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      
      await api.post('/fee-payments', {
        studentId,
        academicYearId: selectedYear,
        ...paymentData
      });
      
      setSuccess('Payment recorded successfully');
      setShowPaymentModal(false);
      
      // Reset payment form
      setPaymentData({
        feeTypeId: '',
        amount: '',
        paymentMethod: 'cash',
        paymentDate: new Date().toISOString().split('T')[0],
        transactionId: '',
        remarks: ''
      });
      
      // Refresh fee details
      fetchStudentFeeDetails();
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (error) {
      console.error('Error recording payment:', error);
      setError('Failed to record payment');
    }
  };

  const generateReceipt = async (paymentId) => {
    try {
      const res = await api.get(`/fee-payments/${paymentId}/receipt`);
      
      // Create a receipt window
      const receiptWindow = window.open('', '_blank', 'width=800,height=600');
      
      if (receiptWindow) {
        const payment = res.data.data;
        
        // Format the receipt HTML
        receiptWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Fee Receipt</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
              .receipt { max-width: 800px; margin: 0 auto; border: 1px solid #ccc; padding: 20px; }
              .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
              .school-name { font-size: 24px; font-weight: bold; margin: 0; }
              .receipt-title { font-size: 18px; margin: 10px 0; }
              .receipt-no { font-weight: bold; }
              .info-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
              .info-table td { padding: 5px 10px; }
              .info-table tr td:first-child { font-weight: bold; width: 40%; }
              .amount-words { margin: 20px 0; font-style: italic; }
              .signature { margin-top: 50px; display: flex; justify-content: space-between; }
              .signature div { width: 40%; }
              .signature-line { border-top: 1px solid #333; margin-top: 30px; }
              @media print {
                body { margin: 0; padding: 10px; }
                .receipt { border: none; }
                .print-btn { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="receipt">
              <div class="header">
                <h1 class="school-name">School Management System</h1>
                <p>123 School Address, City, State - ZIP</p>
                <h2 class="receipt-title">Fee Receipt</h2>
              </div>
              
              <div>
                <span class="receipt-no">Receipt No: ${payment.receipt_number}</span>
                <span style="float: right;">Date: ${new Date(payment.payment_date).toLocaleDateString()}</span>
              </div>
              
              <table class="info-table">
                <tr>
                  <td>Student Name:</td>
                  <td>${payment.firstName} ${payment.lastName}</td>
                </tr>
                <tr>
                  <td>Admission No:</td>
                  <td>${payment.admission_no}</td>
                </tr>
                <tr>
                  <td>Class & Section:</td>
                  <td>${payment.class_name} - ${payment.section_name}</td>
                </tr>
                <tr>
                  <td>Fee Type:</td>
                  <td>${payment.fee_type_name}</td>
                </tr>
                <tr>
                  <td>Payment Method:</td>
                  <td>${payment.payment_method.replace('_', ' ').toUpperCase()}</td>
                </tr>
                ${payment.transaction_id ? `
                <tr>
                  <td>Transaction ID:</td>
                  <td>${payment.transaction_id}</td>
                </tr>` : ''}
                <tr>
                  <td>Amount:</td>
                  <td>$${parseFloat(payment.amount).toFixed(2)}</td>
                </tr>
              </table>
              
              <div class="amount-words">
                Amount in words: ${numberToWords(payment.amount)} dollars only
              </div>
              
              ${payment.remarks ? `
              <div style="margin: 15px 0;">
                <strong>Remarks:</strong> ${payment.remarks}
              </div>` : ''}
              
              <div class="signature">
                <div>
                  <div class="signature-line"></div>
                  <p>Received by: ${payment.collected_by_name}</p>
                </div>
                <div>
                  <div class="signature-line"></div>
                  <p>School Stamp</p>
                </div>
              </div>
              
              <div style="margin-top: 30px; text-align: center; font-size: 12px;">
                <p>This is a computer generated receipt and does not require signature.</p>
              </div>
              
              <button class="print-btn" onclick="window.print()" style="margin-top: 20px; padding: 5px 10px;">
                Print Receipt
              </button>
            </div>
          </body>
          </html>
        `);
        
        receiptWindow.document.close();
      } else {
        alert('Please allow popups to view the receipt');
      }
    } catch (error) {
      console.error('Error generating receipt:', error);
      setError('Failed to generate receipt');
    }
  };

  // Helper function to convert number to words
  const numberToWords = (amount) => {
    const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
    
    const numString = parseFloat(amount).toFixed(2);
    const dollars = Math.floor(parseFloat(amount));
    const cents = Math.round((parseFloat(amount) - dollars) * 100);
    
    if (dollars === 0) {
      return 'zero';
    }
    
    const convertLessThanOneThousand = (num) => {
      if (num === 0) return '';
      if (num < 10) return ones[num];
      if (num < 20) return teens[num - 10];
      if (num < 100) {
        let result = tens[Math.floor(num / 10)];
        if (num % 10 !== 0) result += ' ' + ones[num % 10];
        return result;
      }
      let result = ones[Math.floor(num / 100)] + ' hundred';
      if (num % 100 !== 0) result += ' ' + convertLessThanOneThousand(num % 100);
      return result;
    };

    let words = '';

    if (dollars === 0) {
      words = 'zero';
    } else if (dollars < 1000) {
      words = convertLessThanOneThousand(dollars);
    } else if (dollars < 1000000) {
      words = convertLessThanOneThousand(Math.floor(dollars / 1000)) + ' thousand';
      if (dollars % 1000 !== 0) words += ' ' + convertLessThanOneThousand(dollars % 1000);
    } else if (dollars < 1000000000) {
      words = convertLessThanOneThousand(Math.floor(dollars / 1000000)) + ' million';
      if (dollars % 1000000 !== 0) words += ' ' + convertLessThanOneThousand(dollars % 1000000);
    }

    if (cents > 0) {
      if (dollars > 0) words += ' and ';
      words += cents + '/100';
    }

    return words.trim();
  };

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Student Fee Management">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                <p>{error}</p>
              </div>
            )}
            
            {success && (
              <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
                <p>{success}</p>
              </div>
            )}
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              {/* Student Information Section */}
              <div className="mb-6 border-b pb-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Student Information</h2>
                
                {student && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <p className="text-gray-600">Name</p>
                      <p className="font-semibold">{student.firstName} {student.lastName}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Admission No</p>
                      <p className="font-semibold">{student.admission_no}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Class & Section</p>
                      <p className="font-semibold">{student.class_name} - {student.section_name}</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Academic Year Selector */}
              <div className="mb-6 flex flex-wrap items-center gap-4">
                <div>
                  <label htmlFor="academicYear" className="block text-sm font-medium text-gray-700 mb-1">
                    Academic Year
                  </label>
                  <select
                    id="academicYear"
                    value={selectedYear}
                    onChange={e => setSelectedYear(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                  >
                    {academicYears.map(year => (
                      <option key={year.id} value={year.id}>
                        {year.year_name} {year.is_current ? '(Current)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {/* Fee Summary */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Fee Summary</h2>
                
                {feeData?.feeSummary && feeData.feeSummary.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Fee Type
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Discount
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Net Amount
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Paid
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Balance
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {feeData.feeSummary.map((fee) => (
                          <tr key={fee.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{fee.fee_type_name}</div>
                              <div className="text-xs text-gray-500">{fee.frequency.replace('_', ' ')}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">${parseFloat(fee.amount).toFixed(2)}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {fee.discountAmount > 0 ? (
                                <div className="text-sm text-green-600">
                                  ${fee.discountAmount.toFixed(2)}
                                  {fee.discount?.discount_percent && 
                                    <span className="text-xs ml-1">
                                      ({fee.discount.discount_percent}%)
                                    </span>
                                  }
                                </div>
                              ) : (
                                <div className="text-sm text-gray-500">$0.00</div>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">${fee.netAmount.toFixed(2)}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-green-600">${fee.paid.toFixed(2)}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className={`text-sm font-medium ${fee.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                ${fee.balance.toFixed(2)}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {fee.balance > 0 && (
                                <button
                                  onClick={() => openPaymentModal(fee.fee_type_id, fee.balance)}
                                  className="text-primary hover:text-primary-dark mr-3"
                                  title="Make Payment"
                                >
                                  <CurrencyDollarIcon className="h-5 w-5 inline" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-100 font-semibold">
                          <td className="px-6 py-3 text-left text-xs text-gray-700 uppercase tracking-wider" colSpan="1">Total</td>
                          <td className="px-6 py-3 text-left text-xs text-gray-700 uppercase tracking-wider">${feeData.feeSummary.reduce((sum, fee) => sum + parseFloat(fee.amount), 0).toFixed(2)}</td>
                          <td className="px-6 py-3 text-left text-xs text-gray-700 uppercase tracking-wider">${feeData.feeSummary.reduce((sum, fee) => sum + fee.discountAmount, 0).toFixed(2)}</td>
                          <td className="px-6 py-3 text-left text-xs text-gray-700 uppercase tracking-wider">${feeData.feeSummary.reduce((sum, fee) => sum + fee.netAmount, 0).toFixed(2)}</td>
                          <td className="px-6 py-3 text-left text-xs text-green-700 uppercase tracking-wider">${feeData.feeSummary.reduce((sum, fee) => sum + fee.paid, 0).toFixed(2)}</td>
                          <td className="px-6 py-3 text-left text-xs text-red-700 uppercase tracking-wider">${feeData.feeSummary.reduce((sum, fee) => sum + fee.balance, 0).toFixed(2)}</td>
                          <td className="px-6 py-3 text-left text-xs text-gray-700 uppercase tracking-wider"></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-md p-6 text-center">
                    <p className="text-gray-500">No fee structure defined for this student's class.</p>
                  </div>
                )}
              </div>
              
              {/* Recent Payments */}
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment History</h2>
                
                {feeData?.payments && feeData.payments.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Receipt No
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Fee Type
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Method
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {feeData.payments.map((payment) => (
                          <tr key={payment.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{payment.receipt_number}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {new Date(payment.payment_date).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{payment.fee_type_name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">${parseFloat(payment.amount).toFixed(2)}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{payment.payment_method.replace('_', ' ').toUpperCase()}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => generateReceipt(payment.id)}
                                className="text-indigo-600 hover:text-indigo-900 mr-3"
                                title="View Receipt"
                              >
                                <DocumentTextIcon className="h-5 w-5 inline" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-md p-6 text-center">
                    <p className="text-gray-500">No payment records found for this academic year.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        
        {/* Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 overflow-y-auto z-50">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handlePaymentSubmit}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      Record Fee Payment
                    </h3>
                    
                    {error && (
                      <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                        <p>{error}</p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label htmlFor="feeTypeId" className="block text-sm font-medium text-gray-700 mb-1">
                          Fee Type
                        </label>
                        <select
                          id="feeTypeId"
                          name="feeTypeId"
                          required
                          value={paymentData.feeTypeId}
                          onChange={handlePaymentInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                          <option value="">Select Fee Type</option>
                          {allFeeTypes.map(type => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">
                          Amount ($)
                        </label>
                        <input
                          type="number"
                          id="amount"
                          name="amount"
                          required
                          min="0.01"
                          step="0.01"
                          value={paymentData.amount}
                          onChange={handlePaymentInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700 mb-1">
                          Payment Date
                        </label>
                        <input
                          type="date"
                          id="paymentDate"
                          name="paymentDate"
                          required
                          value={paymentData.paymentDate}
                          onChange={handlePaymentInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
                          Payment Method
                        </label>
                        <select
                          id="paymentMethod"
                          name="paymentMethod"
                          required
                          value={paymentData.paymentMethod}
                          onChange={handlePaymentInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                          <option value="cash">Cash</option>
                          <option value="cheque">Cheque</option>
                          <option value="online">Online Payment</option>
                          <option value="bank_transfer">Bank Transfer</option>
                        </select>
                      </div>
                      
                      {paymentData.paymentMethod !== 'cash' && (
                        <div>
                          <label htmlFor="transactionId" className="block text-sm font-medium text-gray-700 mb-1">
                            Transaction ID
                          </label>
                          <input
                            type="text"
                            id="transactionId"
                            name="transactionId"
                            value={paymentData.transactionId}
                            onChange={handlePaymentInputChange}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                          />
                        </div>
                      )}
                      
                      <div>
                        <label htmlFor="remarks" className="block text-sm font-medium text-gray-700 mb-1">
                          Remarks
                        </label>
                        <textarea
                          id="remarks"
                          name="remarks"
                          rows="2"
                          value={paymentData.remarks}
                          onChange={handlePaymentInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        ></textarea>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Record Payment
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPaymentModal(false)}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </PageContent>
    </div>
  );
};

export default StudentFeeManagement;
