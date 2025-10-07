import React, { useState, useEffect } from 'react';
import api from '../../api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from 'react-router-dom';

const MarksDashboard = () => {
  const [recentExams, setRecentExams] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalExams: 0,
    totalMarksProcessed: 0,
    pendingUploads: 0,
    sentNotifications: 0
  });

  // Load dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [examsResponse, classesResponse, statsResponse] = await Promise.all([
          api.get('/api/exams/recent'),
          api.get('/api/exams/classes'),
          api.get('/api/marks/stats')
        ]);
        
        if (examsResponse.data.success) {
          setRecentExams(examsResponse.data.exams || []);
        }
        
        if (classesResponse.data.success) {
          setClasses(classesResponse.data.data || []);
        }
        
        if (statsResponse.data.success) {
          setStats(statsResponse.data.stats || {});
        }
      } catch (err) {
        setError('Failed to load dashboard data. Please refresh the page.');
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  // Filter exams by class
  const filteredExams = selectedClass
    ? recentExams.filter(exam => exam.classIds.includes(parseInt(selectedClass)))
    : recentExams;

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-2 text-gray-800">Marks Dashboard</h1>
      <p className="mb-4">Overview of exam results and student performance</p>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          {error}
          <button onClick={() => setError('')} className="absolute top-0 bottom-0 right-0 px-4 py-3">
            <span aria-hidden="true">&times;</span>
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <div className="bg-white border-l-4 border-primary shadow h-full py-2">
          <div className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <div className="text-xs font-bold text-primary uppercase mb-1">
                  Total Exams
                </div>
                <div className="h5 mb-0 font-bold text-gray-800">
                  {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div> : stats.totalExams}
                </div>
              </div>
              <div className="ml-2">
                <FontAwesomeIcon icon={faClipboard} size="2x" className="text-gray-300" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border-l-4 border-green-500 shadow h-full py-2">
          <div className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <div className="text-xs font-bold text-green-500 uppercase mb-1">
                  Processed Marks
                </div>
                <div className="h5 mb-0 font-bold text-gray-800">
                  {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div> : stats.totalMarksProcessed}
                </div>
              </div>
              <div className="ml-2">
                <FontAwesomeIcon icon={faChartBar} size="2x" className="text-gray-300" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border-l-4 border-blue-500 shadow h-full py-2">
          <div className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <div className="text-xs font-bold text-blue-500 uppercase mb-1">
                  Pending Uploads
                </div>
                <div className="h5 mb-0 font-bold text-gray-800">
                  {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div> : stats.pendingUploads}
                </div>
              </div>
              <div className="ml-2">
                <FontAwesomeIcon icon={faUpload} size="2x" className="text-gray-300" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border-l-4 border-yellow-500 shadow h-full py-2">
          <div className="p-4">
            <div className="flex items-center">
              <div className="flex-1">
                <div className="text-xs font-bold text-yellow-500 uppercase mb-1">
                  SMS Notifications
                </div>
                <div className="h5 mb-0 font-bold text-gray-800">
                  {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-900"></div> : stats.sentNotifications}
                </div>
              </div>
              <div className="ml-2">
                <FontAwesomeIcon icon={faBell} size="2x" className="text-gray-300" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-4">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-3 border-b">
            <h6 className="m-0 font-bold text-primary">Quick Actions</h6>
          </div>
          <div className="p-4">
            <div className="flex flex-wrap">
              <Link to="/staff/marks/upload" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary mr-2 mb-2">
                <FontAwesomeIcon icon={faUpload} className="mr-2" />
                Upload Marks
              </Link>
              <Link to="/staff/marks/notifications" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 mr-2 mb-2">
                <FontAwesomeIcon icon={faBell} className="mr-2" />
                Send Notifications
              </Link>
              <Link to="/staff/marks/reports" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 mr-2 mb-2">
                <FontAwesomeIcon icon={faChartBar} className="mr-2" />
                View Reports
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Exams */}
      <div className="bg-white shadow rounded-lg mb-4">
        <div className="px-4 py-3 border-b flex justify-between items-center">
          <h6 className="m-0 font-bold text-primary">Recent Exams</h6>
          <select 
            style={{ width: 'auto' }} 
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="form-select block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
          >
            <option value="">All Classes</option>
            {classes.map(cls => (
              <option key={cls.id} value={cls.id}>{cls.name}</option>
            ))}
          </select>
        </div>
        <div className="p-4">
          {loading ? (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2">Loading recent exams...</p>
            </div>
          ) : filteredExams.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exam Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Academic Year</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Classes</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student Count</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Added</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredExams.map((exam, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{exam.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.academicYear}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.classes.join(', ')}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{exam.studentCount}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(exam.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link to={`/staff/marks/exam/${exam.id}`} className="text-primary hover:text-primary-dark mr-2">
                          View Details
                        </Link>
                        <Link to={`/staff/marks/notifications?examId=${exam.id}`} className="text-blue-600 hover:text-blue-800">
                          Send SMS
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-4">
              <p>No exams found. {selectedClass && 'Try selecting a different class or upload new mark sheets.'}</p>
              <Link to="/staff/marks/upload" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary">
                <FontAwesomeIcon icon={faUpload} className="mr-2" />
                Upload Marks
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MarksDashboard;
