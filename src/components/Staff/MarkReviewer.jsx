import React, { useState, useEffect } from 'react';
import axios from 'axios';

const MarkReviewer = ({ extractedMarks, examType, onSaveComplete }) => {
  const [marks, setMarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredMarks, setFilteredMarks] = useState([]);

  useEffect(() => {
    if (extractedMarks && extractedMarks.length > 0) {
      setMarks(extractedMarks.map(mark => ({
        ...mark,
        isValid: true, // Add validation flag for each mark entry
        errors: [] // Array to store validation errors
      })));
    }
  }, [extractedMarks]);

  useEffect(() => {
    // Filter marks based on search term
    if (marks.length > 0) {
      const filtered = marks.filter(mark => 
        mark.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mark.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        mark.className.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMarks(filtered);
    }
  }, [marks, searchTerm]);

  // Validate a single mark entry
  const validateMark = (mark) => {
    const errors = [];
    
    // Check if obtained marks is not greater than total marks
    Object.keys(mark.subjects).forEach(subject => {
      const obtainedMarks = parseFloat(mark.subjects[subject].obtained);
      const totalMarks = parseFloat(mark.subjects[subject].total);
      
      if (obtainedMarks > totalMarks) {
        errors.push(`${subject}: Obtained marks cannot exceed total marks`);
      }
      
      if (obtainedMarks < 0) {
        errors.push(`${subject}: Obtained marks cannot be negative`);
      }
    });
    
    return {
      isValid: errors.length === 0,
      errors
    };
  };

  // Update marks for a student
  const handleMarkChange = (studentIndex, subject, field, value) => {
    const updatedMarks = [...marks];
    updatedMarks[studentIndex].subjects[subject][field] = value;
    
    // Validate the updated mark
    const { isValid, errors } = validateMark(updatedMarks[studentIndex]);
    updatedMarks[studentIndex].isValid = isValid;
    updatedMarks[studentIndex].errors = errors;
    
    setMarks(updatedMarks);
  };

  // Save all marks to the database
  const saveMarks = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    
    // Check if all marks are valid
    const hasInvalidMarks = marks.some(mark => !mark.isValid);
    if (hasInvalidMarks) {
      setError('Please correct validation errors before saving.');
      setLoading(false);
      return;
    }
    
    try {
      const response = await axios.post('/api/marks/save', {
        marks,
        examType
      });
      
      setSuccess('Student marks saved successfully!');
      setEditMode(false);
      
      if (onSaveComplete) {
        onSaveComplete(response.data.marks);
      }
    } catch (error) {
      setError('Failed to save marks: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!marks || marks.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
          <h2 className="text-lg font-semibold">Review Extracted Marks</h2>
        </div>
        <div className="p-10 text-center">
          <p className="text-gray-500">No marks data available. Please upload a mark sheet PDF first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md mb-6">
      <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg flex justify-between items-center">
        <h2 className="text-lg font-semibold">Review Extracted Marks</h2>
        <div className="flex space-x-2">
          <button 
            className={`px-3 py-1 rounded text-sm font-medium ${
              editMode 
                ? 'bg-white text-primary-700'
                : 'bg-transparent border border-white text-white hover:bg-white hover:text-primary-700'
            }`}
            onClick={() => setEditMode(!editMode)}
          >
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"></path>
              </svg>
              {editMode ? "Cancel Editing" : "Edit Marks"}
            </span>
          </button>
          
          {editMode && (
            <button 
              className={`px-3 py-1 rounded text-sm font-medium ${
                loading 
                  ? 'bg-green-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
              onClick={saveMarks} 
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
                  </svg>
                  Save Marks
                </span>
              )}
            </button>
          )}
        </div>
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
        
        <div className="mb-4">
          <div className="flex w-full">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search by student name, roll number, or class..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="ml-2 px-3 py-2 border border-gray-300 rounded-md text-sm leading-4 font-medium text-gray-700 hover:text-gray-500 focus:outline-none focus:border-blue-300 focus:shadow-outline-blue active:bg-gray-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>
        
        <div className="overflow-x-auto">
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
                {marks.length > 0 && marks[0].subjects && Object.keys(marks[0].subjects).map(subject => (
                  <th key={subject} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {subject}
                  </th>
                ))}
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredMarks.map((mark, studentIndex) => (
                <tr key={studentIndex} className={!mark.isValid ? 'bg-red-50' : (studentIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50')}>
                  <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                    {mark.rollNumber}
                  </td>
                  <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                    {mark.studentName}
                  </td>
                  <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                    {mark.className}
                  </td>
                  
                  {Object.entries(mark.subjects).map(([subject, scores]) => (
                    <td key={subject} className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                      {editMode ? (
                        <div className="flex items-center space-x-2">
                          <div className="relative rounded-md shadow-sm">
                            <input
                              type="number"
                              min="0"
                              max={scores.total}
                              value={scores.obtained}
                              onChange={(e) => handleMarkChange(
                                studentIndex, 
                                subject, 
                                'obtained', 
                                e.target.value
                              )}
                              className={`block w-16 sm:text-sm rounded-md ${
                                mark.errors.some(err => err.includes(subject))
                                  ? 'border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500' 
                                  : 'border-gray-300 focus:ring-primary-500 focus:border-primary-500'
                              }`}
                            />
                          </div>
                          <span>/</span>
                          <div className="relative rounded-md shadow-sm">
                            <input
                              type="number"
                              min="1"
                              value={scores.total}
                              onChange={(e) => handleMarkChange(
                                studentIndex, 
                                subject, 
                                'total', 
                                e.target.value
                              )}
                              className="block w-16 border-gray-300 rounded-md focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                            />
                          </div>
                        </div>
                      ) : (
                        <span>{scores.obtained}/{scores.total}</span>
                      )}
                    </td>
                  ))}
                  
                  <td className="px-6 py-2 whitespace-nowrap text-sm">
                    {mark.isValid ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <svg className="mr-1.5 h-2 w-2 text-green-400" fill="currentColor" viewBox="0 0 8 8">
                          <circle cx="4" cy="4" r="3" />
                        </svg>
                        Valid
                      </span>
                    ) : (
                      <div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <svg className="mr-1.5 h-2 w-2 text-red-400" fill="currentColor" viewBox="0 0 8 8">
                            <circle cx="4" cy="4" r="3" />
                          </svg>
                          Errors
                        </span>
                        <ul className="mt-1 text-xs text-red-600">
                          {mark.errors.map((error, i) => (
                            <li key={i} className="list-disc list-inside">{error}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredMarks.length === 0 && (
          <div className="text-center py-4">
            <p className="text-gray-500">No matching students found. Try adjusting your search.</p>
          </div>
        )}
        
        {editMode && (
          <div className="flex justify-end mt-4">
            <button 
              className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                loading 
                  ? 'bg-green-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500'
              }`}
              onClick={saveMarks} 
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"></path>
                  </svg>
                  Save Marks
                </span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkReviewer;
