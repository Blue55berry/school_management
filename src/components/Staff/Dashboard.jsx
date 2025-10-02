import React, { useState, useEffect, useContext } from 'react';
import { UserGroupIcon, CalendarIcon, ClockIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import api from '../../api';
import AuthContext from '../../context/AuthContext';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    upcomingEvents: []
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
          totalStudents: 35,
          presentToday: 32,
          absentToday: 3,
          upcomingEvents: [
            { id: 1, title: 'Parent-Teacher Meeting', date: '2023-04-28' },
            { id: 2, title: 'Math Quiz', date: '2023-04-25' },
            { id: 3, title: 'Science Project Submission', date: '2023-05-05' }
          ]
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
        <div className="mb-6">
          <div className="text-xl font-semibold text-gray-800">
            Welcome back, {user.fullName}
          </div>
          <p className="text-gray-600">
            Here's what's happening with your class today.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
          
          {/* Present Today Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-500">
                <CalendarIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500 uppercase font-semibold">Present Today</p>
                <p className="text-2xl font-bold text-gray-800">{stats.presentToday}</p>
              </div>
            </div>
          </div>
          
          {/* Absent Today Card */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-red-100 text-red-500">
                <ClockIcon className="h-8 w-8" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-500 uppercase font-semibold">Absent Today</p>
                <p className="text-2xl font-bold text-gray-800">{stats.absentToday}</p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Today's Timetable */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-800">Today's Timetable</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {[
                { id: 1, subject: 'Mathematics', time: '9:00 AM - 10:00 AM' },
                { id: 2, subject: 'Science', time: '10:00 AM - 11:00 AM' },
                { id: 3, subject: 'English', time: '11:15 AM - 12:15 PM' },
                { id: 4, subject: 'History', time: '1:00 PM - 2:00 PM' },
                { id: 5, subject: 'Computer Science', time: '2:00 PM - 3:00 PM' }
              ].map(item => (
                <div key={item.id} className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="p-2 rounded-full bg-indigo-100 text-indigo-500">
                      <AcademicCapIcon className="h-5 w-5" />
                    </div>
                    <div className="ml-4 flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.subject}</p>
                    </div>
                    <div className="text-sm text-gray-500">
                      {item.time}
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
              {stats.upcomingEvents.map(event => (
                <div key={event.id} className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{event.title}</p>
                    </div>
                    <div className="ml-auto">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {event.date}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {stats.upcomingEvents.length === 0 && (
                <div className="px-6 py-4 text-center text-gray-500">
                  No upcoming events
                </div>
              )}
            </div>
          </div>
        </div>
      </PageContent>
    </div>
  );
};

export default Dashboard;
