// my-react-app/src/components/Staff/AttendanceSelector.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const AttendanceSelector = () => {
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [students, setStudents] = useState([]); // New state for students
  const [isLoadingStudents, setIsLoadingStudents] = useState(false); // New loading state
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(''); // New error state
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClassesAndSections = async () => {
      try {
        const [classesRes, sectionsRes] = await Promise.all([
          api.get('/classes'),
          api.get('/classes/sections')
        ]);

        if (classesRes.data.success) {
          setClasses(classesRes.data.data);
        }

        if (sectionsRes.data.success) {
          setSections(sectionsRes.data.data);
        }
      } catch (error) {
        console.error("Error fetching classes and sections:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchClassesAndSections();
  }, []);

  useEffect(() => {
    const fetchStudentsForClassSection = async () => {
      if (selectedClass && selectedSection) {
        setIsLoadingStudents(true);
        try {
          const response = await api.get(`/students/class/${selectedClass}/section/${selectedSection}`);
          if (response.data.success) {
            setStudents(response.data.data);
          } else {
            setStudents([]);
            setError('Failed to fetch students.');
          }
        } catch (error) {
          console.error("Error fetching students:", error.response ? error.response.data : error.message);
          setError(error.response?.data?.message || 'Failed to load students. Please try again.');
          setStudents([]);
        } finally {
          setIsLoadingStudents(false);
        }
      } else {
        setStudents([]); // Clear students if class or section is not selected
        setError(''); // Clear error when selections are cleared
      }
    };

    fetchStudentsForClassSection();
  }, [selectedClass, selectedSection]);

  const handleGoToAttendance = () => {
    if (selectedClass && selectedSection) {
      navigate(`/staff/attendance/${selectedClass}/${selectedSection}`);
    }
  };

  const filteredSections = selectedClass
    ? sections.filter(section => section.class_id === parseInt(selectedClass))
    : [];

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Select Class for Attendance">
        <div className="bg-white p-6 rounded-lg shadow-md">
          {isLoading ? (
            <p>Loading classes...</p>
          
          ) : (
            <>
              <div className="flex items-center space-x-4">
                <div>
                  <label htmlFor="class" className="block text-sm font-medium text-gray-700">Class</label>
                  <select
                    id="class"
                    value={selectedClass}
                    onChange={(e) => {
                      setSelectedClass(e.target.value);
                      setError(''); // Clear error on class change
                    }}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                  >
                    <option value="">Select Class</option>
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="section" className="block text-sm font-medium text-gray-700">Section</label>
                  <select
                    id="section"
                    value={selectedSection}
                    onChange={(e) => {
                      setSelectedSection(e.target.value);
                      setError(''); // Clear error on section change
                    }}
                    disabled={!selectedClass}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                  >
                    <option value="">Select Section</option>
                    {filteredSections.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleGoToAttendance}
                  disabled={!selectedClass || !selectedSection || students.length === 0}
                  className="mt-6 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
                >
                  Take Attendance
                </button>
              </div>

              {error && (
                <div className="mb-4 mt-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                  <p>{error}</p>
                </div>
              )}

              {isLoadingStudents ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                </div>
              ) : students.length > 0 ? (
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Students in Selected Class/Section ({students.length})</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admission No.</th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {students.map(student => (
                          <tr key={student.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{student.admission_no}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{student.gender}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (selectedClass && selectedSection && !isLoadingStudents) && (
                <p className="mt-6 text-gray-500">No students found for the selected class and section.</p>
              )}
            </>
          )}  
          </div>    
          </PageContent>
    </div>
  );
};

export default AttendanceSelector;
