import React, { useState, useEffect } from 'react';
import { UserGroupIcon, UserIcon, AcademicCapIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalStaff: 0,
    totalClasses: 0,
    pendingFees: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // In a real app, you would fetch actual dashboard data
    // This is just for demonstration purposes
    const fetchDashboardData = async () => {
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setStats({
          totalStudents: 587,
          totalStaff: 42,
          totalClasses: 18,
          pendingFees: 156
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex">
        <Sidebar />
        <PageContent title="Dashboard">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        </PageContent>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Dashboard">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Stats Card - Students */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-500">
                <UserGroupIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500 uppercase font-semibold">Students</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalStudents}</p>
              </div>
            </div>
          </div>
          
          {/* Stats Card - Staff */}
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
          
          {/* Stats Card - Classes */}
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
          
          {/* Stats Card - Pending Fees */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-500">
                <CurrencyDollarIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500 uppercase font-semibold">Pending Fees</p>
                <p className="text-2xl font-bold text-gray-800">{stats.pendingFees}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Students */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Recent Students</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {[
                { id: 1, name: 'John Smith', class: 'Class 10-A', date: '2023-04-15' },
                { id: 2, name: 'Sarah Johnson', class: 'Class 8-B', date: '2023-04-10' },
                { id: 3, name: 'Michael Brown', class: 'Class 9-C', date: '2023-04-08' },
                { id: 4, name: 'Emily Davis', class: 'Class 7-A', date: '2023-04-05' },
                { id: 5, name: 'Robert Wilson', class: 'Class 11-B', date: '2023-04-01' }
              ].map(student => (
                <div key={student.id} className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-gray-500 font-medium">{student.name.substring(0, 2)}</span>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-900">{student.name}</p>
                      <p className="text-sm text-gray-500">{student.class}</p>
                    </div>
                    <div className="ml-auto">
                      <span className="text-xs text-gray-500">{student.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Upcoming Events */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Upcoming Events</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {[
                { id: 1, title: 'Annual Sports Day', date: '2023-05-15', type: 'Sports' },
                { id: 2, title: 'Parent-Teacher Meeting', date: '2023-04-28', type: 'Meeting' },
                { id: 3, title: 'Science Exhibition', date: '2023-05-10', type: 'Academic' },
                { id: 4, title: 'Final Exams Begin', date: '2023-06-01', type: 'Exam' },
                { id: 5, title: 'Summer Vacation Starts', date: '2023-06-15', type: 'Holiday' }
              ].map(event => (
                <div key={event.id} className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{event.title}</p>
                      <p className="text-sm text-gray-500">{event.type}</p>
                    </div>
                    <div className="ml-auto">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {event.date}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PageContent>
    </div>
  );
};

export default Dashboard;
