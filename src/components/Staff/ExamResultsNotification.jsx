import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Link } from 'react-router-dom';

const ExamResultsNotification = () => {
  const [exams, setExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [showEligibleStudents, setShowEligibleStudents] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [sendingMessages, setSendingMessages] = useState(false);
  const [formData, setFormData] = useState({
    examId: '',
    classId: '',
    previewOnly: false
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load exam types and classes
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [examResponse, classResponse] = await Promise.all([
          api.get('/api/exams/types'),
          api.get('/api/exams/classes')
        ]);
        
        setExams(examResponse.data.data);
        setClasses(classResponse.data.data);
      } catch (err) {
        setError('Failed to load form data. Please refresh the page.');
        console.error('Error loading form data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Check eligible students
  const checkEligibleStudents = async () => {
    if (!formData.examId) {
      setError('Please select an exam type first');
      return;
    }
    
    setError('');
    setLoadingStudents(true);
    
    try {
      const params = { examId: formData.examId };
      if (formData.classId) {
        params.classId = formData.classId;
      }
      
      const response = await api.get('/api/sms/eligible-students', { params });
      
      if (response.data.success) {
        setEligibleStudents(response.data.students);
        setShowEligibleStudents(true);
      } else {
        setError(response.data.message || 'Failed to fetch eligible students');
      }
    } catch (err) {
      setError('Error checking eligible students: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoadingStudents(false);
    }
  };

  // Generate SMS preview
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.examId) {
      setError('Please select an exam type first');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      const params = { examId: formData.examId };
      if (formData.classId) {
        params.classId = formData.classId;
      }
      
      const response = await api.get('/api/sms/preview', { params });
      
      if (response.data.success) {
        setPreviewData(response.data);
        setShowPreview(true);
      } else {
        setError(response.data.message || 'Failed to generate preview');
      }
    } catch (err) {
      setError('Error generating preview: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Send SMS messages
  const sendMessages = async () => {
    setSendingMessages(true);
    
    try {
      const response = await api.post('/api/sms/send', {
        examId: formData.examId,
        classId: formData.classId || null
      });
      
      if (response.data.success) {
        setSuccess(`Successfully sent ${response.data.sent} SMS messages. Failed: ${response.data.failed}`);
        setShowPreview(false);
      } else {
        setError(response.data.message || 'Failed to send SMS messages');
      }
    } catch (err) {
      setError('Error sending SMS: ' + (err.response?.data?.message || err.message));
    } finally {
      setSendingMessages(false);
    }
  };

  return (
    <div className="container px-4 mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Exam Results Notification</h1>
      <p className="mb-6 text-gray-600">Send exam results to parents via SMS</p>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div>
          <div className="bg-white rounded-lg shadow-md mb-6">
            <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
              <h2 className="text-lg font-semibold">Send Exam Results</h2>
            </div>
            <div className="p-5">
              {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 relative">
                  <span className="block sm:inline">{error}</span>
                  <button 
                    className="absolute top-0 bottom-0 right-0 px-4 py-3"
                    onClick={() => setError('')}
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </button>
                </div>
              )}
              
              {success && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 relative">
                  <span className="block sm:inline">{success}</span>
                  <button 
                    className="absolute top-0 bottom-0 right-0 px-4 py-3"
                    onClick={() => setSuccess('')}
                  >
                    <span className="sr-only">Close</span>
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                      <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                  </button>
                </div>
              )}
              
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label htmlFor="examId" className="block text-gray-700 text-sm font-bold mb-2">
                    Select Exam
                  </label>
                  <select
                    id="examId"
                    name="examId"
                    value={formData.examId}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  >
                    <option value="">-- Select Exam --</option>
                    {exams.map(exam => (
                      <option key={exam.id} value={exam.id}>
                        {exam.name} ({exam.academic_year})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="classId" className="block text-gray-700 text-sm font-bold mb-2">
                    Filter by Class (Optional)
                  </label>
                  <select
                    id="classId"
                    name="classId"
                    value={formData.classId}
                    onChange={handleChange}
                    disabled={loading}
                    className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  >
                    <option value="">All Classes</option>
                    {classes.map(classItem => (
                      <option key={classItem.id} value={classItem.id}>
                        {classItem.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      id="previewOnly"
                      name="previewOnly"
                      checked={formData.previewOnly}
                      onChange={handleChange}
                      disabled={loading}
                      className="form-checkbox h-5 w-5 text-primary-600"
                    />
                    <span className="ml-2 text-gray-700">Preview only (don't actually send SMS)</span>
                  </label>
                </div>
                
                <div className="flex justify-between">
                  <button 
                    type="submit" 
                    className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                    disabled={loading || !formData.examId}
                  >
                    {loading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Processing...
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                        </svg>
                        Send Results
                      </span>
                    )}
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={checkEligibleStudents}
                    disabled={loadingStudents || !formData.examId}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
                  >
                    {loadingStudents ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Checking...
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        Check Eligible Students
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
          
          {showEligibleStudents && (
            <div className="bg-white rounded-lg shadow-md mb-6">
              <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
                <h2 className="text-lg font-semibold">Eligible Students</h2>
              </div>
              <div className="p-5">
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-blue-800">
                        <strong>{eligibleStudents.length}</strong> students have parent phone numbers and are eligible for SMS notifications.
                      </p>
                    </div>
                  </div>
                </div>
                
                {eligibleStudents.length > 0 ? (
                  <div className="max-h-96 overflow-y-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Roll #
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Name
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Class
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Parent Phone
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {eligibleStudents.map((student, index) => (
                          <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                            <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                              {student.roll_number}
                            </td>
                            <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                              {student.name}
                            </td>
                            <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                              {student.class_name}
                            </td>
                            <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                              {student.parent_phone}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-center text-gray-500 py-4">No students with parent phone numbers found.</p>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div>
          <div className="bg-white rounded-lg shadow-md mb-6">
            <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
              <h2 className="text-lg font-semibold">SMS Notification Info</h2>
            </div>
            <div className="p-5">
              <h3 className="text-lg font-semibold mb-2">About SMS Notifications:</h3>
              <p className="mb-2">This feature allows you to send exam results directly to parents via SMS. The system will:</p>
              <ul className="list-disc pl-5 mb-4 space-y-1">
                <li>Identify students with parent phone numbers</li>
                <li>Compile individual result summaries for each student</li>
                <li>Send personalized SMS messages to parents with their child's results</li>
              </ul>
              
              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-500" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> SMS messages are charged per message. Please ensure you check the eligible students count before sending to avoid unexpected costs.
                    </p>
                  </div>
                </div>
              </div>
              
              <h3 className="text-lg font-semibold mb-2">SMS Message Format:</h3>
              <div className="bg-gray-50 rounded p-3 border border-gray-200">
                <p className="text-sm text-gray-700">
                  Dear Parent, Your child [Student Name] (Roll #[Roll Number], [Class]) has scored [Obtained]/[Total] ([Percentage]%) in [Exam Name] exam. Subject-wise: Math: 85/100, Science: 90/100, etc.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full md:max-w-2xl">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      SMS Preview
                    </h3>
                    
                    {previewData && (
                      <>
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4">
                          <div className="flex">
                            <div className="flex-shrink-0">
                              <svg className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div className="ml-3">
                              <p className="text-sm text-blue-800">
                                <strong>Note:</strong> This is a preview of the SMS messages that will be sent to parents.
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        <p className="mb-4 text-gray-700">
                          You are about to send <strong>{previewData.count}</strong> SMS messages.
                        </p>
                        
                        {previewData.samples && previewData.samples.length > 0 && (
                          <div className="border border-gray-200 rounded-md mb-4">
                            <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 rounded-t-md">
                              Sample Messages
                            </div>
                            <ul className="divide-y divide-gray-200">
                              {previewData.samples.map((sample, index) => (
                                <li key={index} className="p-4">
                                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                                    Sample {index + 1} - To: {sample.phone}
                                  </h4>
                                  <div className="bg-gray-50 p-3 rounded border border-gray-200 text-sm text-gray-700">
                                    {sample.message}
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {previewData.no_phone && previewData.no_phone.length > 0 && (
                          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-4">
                            <h4 className="text-sm font-medium text-yellow-800 mb-2">
                              Notice: {previewData.no_phone.length} students have no parent phone number and will be skipped:
                            </h4>
                            <ul className="list-disc pl-5 text-sm text-yellow-800">
                              {previewData.no_phone.map((student, index) => (
                                <li key={index}>{student.name} ({student.class_name})</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                {!formData.previewOnly && (
                  <button 
                    type="button" 
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={sendMessages} 
                    disabled={sendingMessages}
                  >
                    {sendingMessages ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                        </svg>
                        Send Messages
                      </span>
                    )}
                  </button>
                )}
                <button 
                  type="button" 
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setShowPreview(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamResultsNotification;
