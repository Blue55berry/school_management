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
  const [isLoading, setIsLoading] = useState(true);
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
            <div className="flex items-center space-x-4">
              <div>
                <label htmlFor="class" className="block text-sm font-medium text-gray-700">Class</label>
                <select
                  id="class"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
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
                  onChange={(e) => setSelectedSection(e.target.value)}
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
                disabled={!selectedClass || !selectedSection}
                className="mt-6 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50"
              >
                Take Attendance
              </button>
            </div>
          )}
        </div>
      </PageContent>
    </div>
  );
};

export default AttendanceSelector;
