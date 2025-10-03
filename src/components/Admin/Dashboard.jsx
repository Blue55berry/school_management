// components/Admin/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  UserGroupIcon, 
  UserIcon, 
  AcademicCapIcon, 
  CurrencyDollarIcon, 
  ClipboardDocumentCheckIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const AdminDashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalStaff: 0,
    totalClasses: 0,
    attendanceToday: {
      present: 0,
      absent: 0,
      total: 0
    },
    recentAdmissions: [],
    staffAttendance: {
      present: 0,
      absent: 0,
      total: 0
    }
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch all stats in parallel
        const [studentsRes, staffRes, classesRes, attendanceRes] = await Promise.all([
          api.get('/students/count'),
          api.get('/users/count?role=staff'),
          api.get('/classes/count'),
          api.get(`/attendance/summary/${new Date().toISOString().split('T')[0]}`)
        ]);
        
        // Fetch recent admissions
        const recentAdmissionsRes = await api.get('/students?limit=5&sort=admission_date:desc');
        
        setStats({
          totalStudents: studentsRes.data.count || 0,
          totalStaff: staffRes.data.count || 0,
          totalClasses: classesRes.data.count || 0,
          attendanceToday: {
            present: attendanceRes.data.present_count || 0,
            absent: attendanceRes.data.absent_count || 0,
            total: attendanceRes.data.total_students || 0
          },
          recentAdmissions: recentAdmissionsRes.data.data || [],
          staffAttendance: {
            present: 15, // Mock data, replace with actual API call
            absent: 2,
            total: 17
          }
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);
  
  // Calculate percentages for attendance
  const studentAttendancePercent = stats.attendanceToday.total === 0 ? 0 :
    Math.round((stats.attendanceToday.present / stats.attendanceToday.total) * 100);
  
  const staffAttendancePercent = stats.staffAttendance.total === 0 ? 0 :
    Math.round((stats.staffAttendance.present / stats.staffAttendance.total) * 100);

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Admin Dashboard">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Students Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-blue-500">
                    <UserGroupIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">Total Students</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalStudents}</p>
                  </div>
                </div>
              </div>
              
              {/* Staff Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-500">
                    <UserIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">Staff</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalStaff}</p>
                  </div>
                </div>
              </div>
              
              {/* Classes Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 text-purple-500">
                    <AcademicCapIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">Classes</p>
                    <p className="text-2xl font-bold text-gray-800">{stats.totalClasses}</p>
                  </div>
                </div>
              </div>
              
              {/* Attendance Card */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 text-yellow-500">
                    <ClipboardDocumentCheckIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">Today's Attendance</p>
                    <p className="text-2xl font-bold text-gray-800">{studentAttendancePercent}%</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Secondary Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Attendance Chart */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Student Attendance</h2>
                <div className="flex items-center">
                  <div className="w-full mr-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Present: {stats.attendanceToday.present}/{stats.attendanceToday.total}</span>
                      <span className="text-sm font-medium text-gray-700">{studentAttendancePercent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${studentAttendancePercent}%` }}></div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center mt-4">
                  <div className="w-full mr-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Staff Present: {stats.staffAttendance.present}/{stats.staffAttendance.total}</span>
                      <span className="text-sm font-medium text-gray-700">{staffAttendancePercent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div className="bg-blue-500 h-2.5 rounded-full" style={{ width: `${staffAttendancePercent}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Quick Links */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 gap-4">
                  <Link to="/admin/students/add" className="flex flex-col items-center justify-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100">
                    <UserGroupIcon className="h-8 w-8 text-blue-500" />
                    <span className="mt-2 text-sm font-medium text-gray-700">Add Student</span>
                  </Link>
                  
                  <Link to="/admin/users/add" className="flex flex-col items-center justify-center p-4 bg-green-50 rounded-lg hover:bg-green-100">
                    <UserIcon className="h-8 w-8 text-green-500" />
                    <span className="mt-2 text-sm font-medium text-gray-700">Add Staff</span>
                  </Link>
                  
                  <Link to="/admin/classes" className="flex flex-col items-center justify-center p-4 bg-purple-50 rounded-lg hover:bg-purple-100">
                    <AcademicCapIcon className="h-8 w-8 text-purple-500" />
                    <span className="mt-2 text-sm font-medium text-gray-700">Manage Classes</span>
                  </Link>
                  
                  <Link to="/admin/reports" className="flex flex-col items-center justify-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100">
                    <ChartBarIcon className="h-8 w-8 text-yellow-500" />
                    <span className="mt-2 text-sm font-medium text-gray-700">Reports</span>
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Recent Admissions */}
            <div className="bg-white rounded-lg shadow">
                            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-800">Recent Admissions</h2>
                <Link to="/admin/students" className="text-sm font-medium text-primary hover:text-primary-dark">
                  View All
                </Link>
              </div>
              
              <div className="divide-y divide-gray-200">
                {stats.recentAdmissions.length === 0 ? (
                  <div className="px-6 py-4 text-center text-gray-500">
                    No recent admissions found.
                  </div>
                ) : (
                  stats.recentAdmissions.map((student) => (
                    <div key={student.id} className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                          {student.photo_url ? (
                            <img 
                              className="h-10 w-10 rounded-full" 
                              src={student.photo_url} 
                              alt={student.firstName} 
                            />
                          ) : (
                            <span className="text-gray-500 font-medium">
                              {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                            </span>
                          )}
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {student.firstName} {student.lastName}
                          </div>
                          <div className="text-sm text-gray-500 flex">
                            <span className="mr-2">{student.admission_no}</span>
                            <span>•</span>
                            <span className="ml-2">{student.class_name} {student.section_name}</span>
                          </div>
                        </div>
                        <div>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {new Date(student.admission_date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </PageContent>
    </div>
  );
};

export default AdminDashboard;
