import React, { useState, useEffect } from 'react';
import api from '../../api';
import MarkUploader from './MarkUploader';
import MarkReviewer from './MarkReviewer';

const StudentMarkManagement = () => {
  const [extractedMarks, setExtractedMarks] = useState([]);
  const [currentExamType, setCurrentExamType] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('upload');
  const [savedMarks, setSavedMarks] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [error, setError] = useState('');

  // Load previously saved marks for reference
  useEffect(() => {
    const loadSavedMarks = async () => {
      setLoadingSaved(true);
      try {
        const response = await api.get('/marks/recent');
        setSavedMarks(response.data.marks || []);
      } catch (err) {
        console.error('Failed to load saved marks:', err);
      } finally {
        setLoadingSaved(false);
      }
    };

    loadSavedMarks();
  }, []);

  // Handle when marks extraction is complete
  const handleExtractComplete = (marks, examType) => {
    setExtractedMarks(marks);
    setCurrentExamType(examType);
    setUploadSuccess(`Successfully extracted marks for ${marks.length} students.`);
    setActiveTab('review');
  };

  // Handle when marks are successfully saved
  const handleSaveComplete = (marks) => {
    setSavedMarks([...(Array.isArray(marks) ? marks : [marks]), ...savedMarks].slice(0, 50)); // Keep the 50 most recent entries
  };

  return (
    <div className="container px-4 mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Student Marks Management</h1>
      <p className="mb-6 text-gray-600">Upload, review, and manage student exam results</p>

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
      
      {uploadSuccess && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 relative">
          <span className="block sm:inline">{uploadSuccess}</span>
          <button 
            className="absolute top-0 bottom-0 right-0 px-4 py-3"
            onClick={() => setUploadSuccess('')}
          >
            <span className="sr-only">Close</span>
            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>
      )}

      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('upload')}
            className={`${
              activeTab === 'upload'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm`}
          >
            Upload Marks
          </button>
          <button
            onClick={() => setActiveTab('review')}
            className={`${
              activeTab === 'review'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm`}
          >
            Review & Edit
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`${
              activeTab === 'history'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm`}
          >
            Recent Submissions
          </button>
        </nav>
      </div>

      {activeTab === 'upload' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <MarkUploader onExtractComplete={handleExtractComplete} />
          </div>
          <div>
            <div className="bg-white rounded-lg shadow-md mb-6">
              <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
                <h2 className="text-lg font-semibold">Upload Instructions</h2>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-medium text-gray-900 mb-2">PDF Format Requirements:</h3>
                <ol className="list-decimal pl-5 mb-4 space-y-2">
                  <li>PDF should contain a table with student marks</li>
                  <li>Each row should represent one student</li>
                  <li>The table should have the following columns:
                    <ul className="list-disc pl-5 mt-1">
                      <li>Roll Number</li>
                      <li>Student Name</li>
                      <li>Class/Section</li>
                      <li>Subject marks (e.g., Mathematics, Science, etc.)</li>
                    </ul>
                  </li>
                  <li>Mark format should be "obtained/total" (e.g., 85/100) or in separate columns</li>
                </ol>
                <p className="text-sm text-gray-600">The system will automatically extract data from properly formatted PDFs. For best results, use PDFs exported directly from Excel or similar software.</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {activeTab === 'review' && (
        <MarkReviewer 
          extractedMarks={extractedMarks} 
          examType={currentExamType} 
          onSaveComplete={handleSaveComplete}
        />
      )}
      
      {activeTab === 'history' && (
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="bg-primary-700 text-white px-4 py-3 rounded-t-lg">
            <h2 className="text-lg font-semibold">Recently Saved Mark Sheets</h2>
          </div>
          <div className="p-5">
            {loadingSaved ? (
              <div className="flex justify-center items-center py-10">
                <svg className="animate-spin h-10 w-10 text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="ml-3 text-gray-500">Loading recent submissions...</span>
              </div>
            ) : savedMarks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Exam Type
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Number of Students
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Uploaded By
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {savedMarks.map((item, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                          {item.examType}
                        </td>
                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                          {item.studentCount}
                        </td>
                        <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-900">
                          {item.uploadedBy}
                        </td>
                        <td className="px-6 py-2 whitespace-nowrap text-sm font-medium">
                          <button 
                            className="text-primary-600 hover:text-primary-900 mr-3"
                            onClick={() => {
                              // Logic to view this mark sheet
                            }}
                          >
                            View
                          </button>
                          <button 
                            className="text-gray-600 hover:text-gray-900"
                            onClick={() => {
                              // Logic to download as PDF/Excel
                            }}
                          >
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-10">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path>
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No recently saved mark sheets found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by uploading a mark sheet.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentMarkManagement;
