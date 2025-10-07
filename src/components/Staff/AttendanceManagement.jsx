// components/Staff/AttendanceManagement.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const AttendanceManagement = () => {
  const { classId, sectionId } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [classInfo, setClassInfo] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Fetch students and their attendance for the selected date
  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setIsLoading(true);
        setErrorMessage('');
        
        // First, try to fetch class info
        let classData = null;
        try {
          const classRes = await api.get(`/classes/${classId}/sections/${sectionId}`);
          classData = classRes.data.data;
          setClassInfo(classData);
        } catch (classError) {
          console.error('Error fetching class info:', classError);
          // Continue anyway - we can still show attendance even if class details fail
          setClassInfo({
            class_name: `Class ID: ${classId}`,
            section_name: `Section ID: ${sectionId}`
          });
        }
        
        // Now try to get students in this class, regardless of attendance data
        let studentsList = [];
        try {
          // Try to get students with attendance for the date
          const attendanceRes = await api.get(`/attendance/${classId}/${sectionId}/${date}`);
          
          if (attendanceRes.data.success && Array.isArray(attendanceRes.data.data)) {
            studentsList = attendanceRes.data.data;
          }
        } catch (attendanceError) {
          console.error('Error fetching attendance:', attendanceError);
          
          // If attendance API fails, fall back to just getting students in this class
          try {
            const studentsRes = await api.get(`/students/class/${classId}/section/${sectionId}`);
            if (studentsRes.data.success && Array.isArray(studentsRes.data.data)) {
              studentsList = studentsRes.data.data;
            }
          } catch (studentsError) {
            console.error('Error fetching students:', studentsError);
            setErrorMessage('Failed to load students data. Please try again.');
            studentsList = [];
          }
        }
        
        // Transform the data to include attendance details
        const studentsWithAttendance = studentsList.map(student => ({
          ...student,
          attendanceStatus: student.status || 'present', // Default to present if no record
          attendanceRemarks: student.remarks || ''
        }));
        
        setStudents(studentsWithAttendance);
      } catch (error) {
        console.error('Error in attendance workflow:', error);
        setErrorMessage('Failed to load attendance data. Please check your network connection and try again.');
        setStudents([]); // Ensure students array is empty on error
      } finally {
        setIsLoading(false);
      }
    };

    if (classId && sectionId && date) {
      fetchAttendance();
    } else {
      setErrorMessage('Missing class, section or date information.');
      setIsLoading(false);
    }
  }, [classId, sectionId, date]);

  // Handle attendance status change
  const handleStatusChange = (studentId, status) => {
    setStudents(students.map(student => 
      student.id === studentId ? { ...student, attendanceStatus: status } : student
    ));
  };

  // Handle remarks change
  const handleRemarksChange = (studentId, remarks) => {
    setStudents(students.map(student => 
      student.id === studentId ? { ...student, attendanceRemarks: remarks } : student
    ));
  };

  // Save attendance for all students
  const handleSaveAttendance = async () => {
    if (students.length === 0) {
      setErrorMessage('No students available to mark attendance.');
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage('');
      setSuccessMessage('');
      
      // Prepare attendance data
      const attendanceData = students.map(student => ({
        studentId: student.id,
        status: student.attendanceStatus,
        remarks: student.attendanceRemarks
      }));
      
      // Send the data to the backend
      const response = await api.post('/attendance/bulk', {
        classId,
        sectionId,
        date,
        attendanceData
      });
      
      if (response.data.success) {
        setSuccessMessage('Attendance saved successfully!');
      } else {
        setErrorMessage(response.data.message || 'Failed to save attendance.');
      }
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (error) {
      console.error('Error saving attendance:', error);
      setErrorMessage(
        error.response?.data?.message || 
        'Failed to save attendance. Please check your network connection and try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Mark all students with the same status
  const markAll = (status) => {
    if (students.length === 0) {
      setErrorMessage('No students available to mark attendance.');
      return;
    }
    
    setStudents(students.map(student => ({
      ...student,
      attendanceStatus: status
    })));
  };

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Attendance Management">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-gray-800">
                    {classInfo ? `${classInfo.class_name} - ${classInfo.section_name}` : 'Class Information Unavailable'}
                  </h2>
                  <p className="text-gray-600">Total Students: {students.length}</p>
                </div>
                
                <div className="flex items-center space-x-4">
                  <label htmlFor="date" className="font-medium text-gray-700">Date:</label>
                  <input
                    type="date"
                    id="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                  />
                </div>
              </div>
              
              {students.length > 0 ? (
                <>
                  <div className="flex flex-wrap gap-2 mb-4">
                    <button
                      onClick={() => markAll('present')}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200"
                    >
                      Mark All Present
                    </button>
                    <button
                      onClick={() => markAll('absent')}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded-md hover:bg-red-200"
                    >
                      Mark All Absent
                    </button>
                    <button
                      onClick={() => markAll('late')}
                      className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-md hover:bg-yellow-200"
                    >
                      Mark All Late
                    </button>
                  </div>
                  
                  {errorMessage && (
                    <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                      <p>{errorMessage}</p>
                    </div>
                  )}
                  
                  {successMessage && (
                    <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
                      <p>{successMessage}</p>
                    </div>
                  )}
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Student
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Remarks
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {students.map((student) => (
                          <tr key={student.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                                  <span className="text-gray-500 font-medium">
                                    {student.firstName?.charAt(0) || '?'}{student.lastName?.charAt(0) || '?'}
                                  </span>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">
                                    {student.firstName} {student.lastName}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {student.admission_no || `ID: ${student.id}`}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <select
                                value={student.attendanceStatus}
                                onChange={(e) => handleStatusChange(student.id, e.target.value)}
                                className="rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                              >
                                <option value="present">Present</option>
                                <option value="absent">Absent</option>
                                <option value="late">Late</option>
                                <option value="half_day">Half Day</option>
                                <option value="excused">Excused</option>
                              </select>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="text"
                                value={student.attendanceRemarks || ''}
                                onChange={(e) => handleRemarksChange(student.id, e.target.value)}
                                placeholder="Optional remarks"
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="mt-6 flex justify-end">
                    <button
                      onClick={handleSaveAttendance}
                      disabled={isSaving}
                      className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
                    >
                      {isSaving ? 'Saving...' : 'Save Attendance'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  {errorMessage ? (
                    <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                      <p>{errorMessage}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500">No students found for this class and section.</p>
                  )}
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-4 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                  >
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </PageContent>
    </div>
  );
};

export default AttendanceManagement;
