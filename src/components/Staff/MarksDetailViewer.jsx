import React, { useState, useEffect } from 'react';
import api from '../../api';
import { Link } from 'react-router-dom';

const MarksDetailViewer = ({ examId, classId = null, onBack }) => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredMarks, setFilteredMarks] = useState([]);
  const [examInfo, setExamInfo] = useState(null);
  const [statistics, setStatistics] = useState({
    highestScore: 0,
    lowestScore: 0,
    averageScore: 0,
    passPercentage: 0
  });

  // Load marks for the specified exam
  useEffect(() => {
    const fetchMarks = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/api/marks/by-exam/${examId}${classId ? `?classId=${classId}` : ''}`);
        if (response.data.success) {
          setMarks(response.data.marks);
          setExamInfo(response.data.examInfo);
          
          // Calculate statistics
          calculateStatistics(response.data.marks);
        } else {
          setError(response.data.message || 'Failed to load marks data');
        }
      } catch (err) {
        setError('Error loading marks data: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMarks();
  }, [examId, classId]);

  // Filter marks based on search term
  useEffect(() => {
    if (marks.length > 0) {
      const filtered = marks.filter(mark => 
        mark.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mark.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mark.className.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMarks(filtered);
    }
  }, [marks, searchTerm]);

  // Calculate statistics for the marks
  const calculateStatistics = (marksData) => {
    if (!marksData || marksData.length === 0) return;

    let totalPercentage = 0;
    let highest = 0;
    let lowest = 100;
    let passCount = 0;

    marksData.forEach(mark => {
      const totalObtained = Object.values(mark.subjects).reduce(
        (sum, subject) => sum + parseFloat(subject.obtained), 0
      );
      
      const totalPossible = Object.values(mark.subjects).reduce(
        (sum, subject) => sum + parseFloat(subject.total), 0
      );
      
      const percentage = (totalObtained / totalPossible) * 100;
      
      totalPercentage += percentage;
      highest = Math.max(highest, percentage);
      lowest = Math.min(lowest, percentage);
      
      if (percentage >= 33) { // Assuming 33% as pass mark
        passCount++;
      }
    });

    setStatistics({
      highestScore: highest.toFixed(2),
      lowestScore: lowest.toFixed(2),
      averageScore: (totalPercentage / marksData.length).toFixed(2),
      passPercentage: ((passCount / marksData.length) * 100).toFixed(2)
    });
  };

  // Handle print functionality
  const handlePrint = () => {
    window.print();
  };

  // Export to Excel
  const exportToExcel = () => {
    // Implementation for exporting to Excel
    alert('Export to Excel functionality will be implemented here');
  };

  // Export to PDF
  const exportToPDF = () => {
    // Implementation for exporting to PDF
    alert('Export to PDF functionality will be implemented here');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-10">
        <svg className="animate-spin h-12 w-12 text-primary-500 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-gray-600">Loading marks data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-md my-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error Loading Data</h3>
            <p className="text-sm text-red-700 mt-1">{error}</p>
            <button 
              className="mt-3 inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
              onClick={onBack}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container px-4 mx-auto marks-detail-viewer">
      {/* Exam Information Header */}
      <div className="bg-white rounded-lg shadow-md mb-6 print:shadow-none">
        <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg flex flex-row items-center justify-between print:hidden">
          <h2 className="text-lg font-semibold">
            {examInfo?.name} - {examInfo?.academicYear}
          </h2>
          <div>
            <button 
              onClick={onBack}
              className="ml-2 inline-flex items-center px-3 py-1.5 border border-white text-xs font-medium rounded shadow-sm text-white bg-transparent hover:bg-white hover:text-primary-700 focus:outline-none"
            >
              Back to List
            </button>
          </div>
        </div>
        <div className="p-5">
          <div className="md:flex md:justify-between mb-4">
            <div className="mb-4 md:mb-0">
              <div className="flex flex-col md:flex-row md:space-x-4 mb-4">
                <div className="mb-2 md:mb-0">
                  <span className="font-semibold text-gray-600">Exam:</span> {examInfo?.name}
                </div>
                <div className="mb-2 md:mb-0">
                  <span className="font-semibold text-gray-600">Academic Year:</span> {examInfo?.academicYear}
                </div>
                <div>
                  <span className="font-semibold text-gray-600">Total Students:</span> {marks.length}
                </div>
              </div>

              <div className="relative flex items-center">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search by name, roll number, or class..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm print:hidden"
                />
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center print:hidden"
                  >
                    <svg className="h-5 w-5 text-gray-400 hover:text-gray-500" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex flex-wrap justify-start md:justify-end print:hidden">
              <button 
                onClick={exportToExcel}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-2 mb-2"
              >
                <svg className="mr-2 h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm0 6a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zm0 6a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2z" clipRule="evenodd" />
                </svg>
                Excel
              </button>
              <button 
                onClick={exportToPDF}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mr-2 mb-2"
              >
                <svg className="mr-2 h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
                PDF
              </button>
              <button 
                onClick={handlePrint}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 mb-2"
              >
                <svg className="mr-2 h-4 w-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 4v3H4a2 2 0 00-2 2v3a2 2 0 002 2h1v2a2 2 0 002 2h6a2 2 0 002-2v-2h1a2 2 0 002-2V9a2 2 0 00-2-2h-1V4a2 2 0 00-2-2H7a2 2 0 00-2 2zm8 0H7v3h6V4zm0 8H7v4h6v-4z" clipRule="evenodd" />
                </svg>
                Print
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-primary-50 border-l-4 border-primary-500 p-4 rounded-lg shadow-sm">
              <div className="flex flex-col items-center md:items-start">
                <div className="text-xl font-bold text-primary-700">{statistics.highestScore}%</div>
                <div className="text-sm text-primary-600">Highest Score</div>
              </div>
            </div>
            <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg shadow-sm">
              <div className="flex flex-col items-center md:items-start">
                <div className="text-xl font-bold text-green-700">{statistics.averageScore}%</div>
                <div className="text-sm text-green-600">Average Score</div>
              </div>
            </div>
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg shadow-sm">
              <div className="flex flex-col items-center md:items-start">
                <div className="text-xl font-bold text-blue-700">{statistics.lowestScore}%</div>
                <div className="text-sm text-blue-600">Lowest Score</div>
              </div>
            </div>
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg shadow-sm">
              <div className="flex flex-col items-center md:items-start">
                <div className="text-xl font-bold text-yellow-700">{statistics.passPercentage}%</div>
                <div className="text-sm text-yellow-600">Pass Percentage</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Marks Table */}
      <div className="bg-white rounded-lg shadow-md mb-6 print:shadow-none">
        <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg print:bg-gray-200 print:text-black">
          <h2 className="text-lg font-semibold">Student Marks</h2>
        </div>
        <div className="p-5 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Roll No.
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Class
                </th>
                {marks.length > 0 && marks[0].subjects && 
                  Object.keys(marks[0].subjects).map(subject => (
                    <th key={subject} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {subject}
                    </th>
                  ))
                }
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Grade
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMarks.length > 0 ? (
                filteredMarks.map((mark, index) => {
                  // Calculate totals for this student
                  const totalObtained = Object.values(mark.subjects).reduce(
                    (sum, subject) => sum + parseFloat(subject.obtained), 0
                  );
                  const totalPossible = Object.values(mark.subjects).reduce(
                    (sum, subject) => sum + parseFloat(subject.total), 0
                  );
                  const percentage = (totalObtained / totalPossible) * 100;
                  
                  // Determine grade
                  let grade = 'F';
                  let gradeColor = 'text-red-600';
                  
                  if (percentage >= 90) {
                    grade = 'A+';
                    gradeColor = 'text-green-600';
                  } else if (percentage >= 80) {
                    grade = 'A';
                    gradeColor = 'text-green-600';
                  } else if (percentage >= 70) {
                    grade = 'B+';
                    gradeColor = 'text-green-500';
                  } else if (percentage >= 60) {
                    grade = 'B';
                    gradeColor = 'text-blue-500';
                  } else if (percentage >= 50) {
                    grade = 'C+';
                    gradeColor = 'text-blue-400';
                  } else if (percentage >= 40) {
                    grade = 'C';
                    gradeColor = 'text-yellow-500';
                  } else if (percentage >= 33) {
                    grade = 'D';
                    gradeColor = 'text-yellow-600';
                  }
                  
                  return (
                    <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="px-6 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                        {mark.rollNumber}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                        {mark.studentName}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                        {mark.className}
                      </td>
                      
                      {Object.entries(mark.subjects).map(([subject, scores]) => (
                        <td key={subject} className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                          {scores.obtained}/{scores.total}
                        </td>
                      ))}
                      
                      <td className="px-6 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                        {totalObtained}/{totalPossible}
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                        {percentage.toFixed(2)}%
                      </td>
                      <td className={`px-6 py-2 whitespace-nowrap text-sm font-bold ${gradeColor}`}>
                        {grade}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td 
                    colSpan={Object.keys(marks[0]?.subjects || {}).length + 5} 
                    className="px-6 py-4 text-center text-sm text-gray-500"
                  >
                    No students matching your search criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Print Only - Header */}
      <div className="hidden print:block print:mb-4">
        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold">{examInfo?.name} - {examInfo?.academicYear}</h1>
          <p className="text-lg">Exam Results Report</p>
          <p className="text-sm text-gray-600">Generated on: {new Date().toLocaleDateString()}</p>
        </div>
      </div>
    </div>
  );
};

export default MarksDetailViewer;
