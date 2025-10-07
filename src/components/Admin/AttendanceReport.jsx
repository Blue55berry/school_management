// components/Admin/AttendanceReport.jsx
import React, { useState, useEffect } from 'react';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const AttendanceReport = () => {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    classId: '',
    sectionId: '',
  });
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);

  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const res = await api.get('/classes');
        if (res.data.success) {
          setClasses(res.data.data);
        }
      } catch (err) {
        console.error('Error fetching classes:', err);
      }
    };
    fetchClasses();
  }, []);

  useEffect(() => {
    if (filters.classId) {
      const fetchSections = async () => {
        try {
          const res = await api.get(`/classes/${filters.classId}/sections`);
          if (res.data.success) {
            setSections(res.data.data);
          }
        } catch (err) {
          console.error('Error fetching sections:', err);
          setSections([]);
        }
      };
      fetchSections();
    } else {
      setSections([]);
    }
  }, [filters.classId]);

  useEffect(() => {
    const fetchReport = async () => {
      if (!filters.month || !filters.year) return;
      
      try {
        setIsLoading(true);
        setError('');
        
        let url = `/attendance/summary-by-month`;
        const params = new URLSearchParams();
        params.append('month', filters.month);
        params.append('year', filters.year);
        if (filters.classId) {
          params.append('classId', filters.classId);
        }
        if (filters.sectionId) {
          params.append('sectionId', filters.sectionId);
        }
        
        url += `?${params.toString()}`;

        const res = await api.get(url);
        
        if (res.data.success) {
          setReports(res.data.data);
        } else {
          setError(res.data.message || 'Failed to fetch attendance summary.');
          setReports([]);
        }
      } catch (err) {
        console.error('Error fetching attendance report:', err);
        setError('An error occurred while fetching the report.');
        setReports([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchReport();
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Attendance Report">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div>
              <label htmlFor="month" className="block text-sm font-medium text-gray-700 mb-1">Month</label>
              <select
                id="month"
                name="month"
                value={filters.month}
                onChange={handleFilterChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="year" className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <select
                id="year"
                name="year"
                value={filters.year}
                onChange={handleFilterChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="classId" className="block text-sm font-medium text-gray-700 mb-1">Class</label>
              <select
                id="classId"
                name="classId"
                value={filters.classId}
                onChange={handleFilterChange}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
              >
                <option value="">All Classes</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sectionId" className="block text-sm font-medium text-gray-700 mb-1">Section</label>
              <select
                id="sectionId"
                name="sectionId"
                value={filters.sectionId}
                onChange={handleFilterChange}
                disabled={!filters.classId}
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50 disabled:bg-gray-100"
              >
                <option value="">All Sections</option>
                {sections.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : error ? (
          <div className="text-center py-8 bg-red-50 text-red-700 rounded-lg">
            <p>{error}</p>
          </div>
        ) : reports.length > 0 ? (
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Class</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Section</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Students</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Present Days</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Absent Days</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Late Days</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Half Days</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Excused Days</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reports.map((report, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.class_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.section_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{report.total_students}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">{report.present_days}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">{report.absent_days}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">{report.late_days}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">{report.half_days}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{report.excused_days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-500">No attendance summary available for the selected criteria.</p>
          </div>
        )}
      </PageContent>
    </div>
  );
};

export default AttendanceReport;
