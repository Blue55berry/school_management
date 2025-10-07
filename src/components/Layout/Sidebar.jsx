import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import {
  UserCircleIcon,
  HomeIcon,
  UserGroupIcon,
  DocumentTextIcon,
  CalendarIcon,
  CurrencyDollarIcon,
  CogIcon,
  ArrowLeftOnRectangleIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname.startsWith(path) ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100';
  };

  const baseNavItems = [
    { name: 'Dashboard', icon: HomeIcon, path: user && user.role === 'admin' ? '/admin/dashboard' : '/staff/dashboard' },
    { name: 'User Management', icon: UserCircleIcon, path: '/admin/users' },
    { name: 'Staff Management', icon: UserGroupIcon, path: '/admin/staff' },
    { name: 'Students', icon: UserGroupIcon, path: '/staff/students' },
    { name: 'Attendance', icon: CalendarIcon, path: '/staff/attendance' },
    { name: 'Fee Management', icon: CurrencyDollarIcon, path: '/staff/student-fee' },
    { name: 'Fee Structure', icon: CurrencyDollarIcon, path: '/admin/fee-structure' },
    { name: 'Fee Reports', icon: ChartBarIcon, path: '/admin/fee-reports' },
    { name: 'Attendance Report', icon: CalendarIcon, path: '/admin/attendance-report' },
    { name: 'Communications', icon: DocumentTextIcon, path: '/staff/communications' },
    { name: 'Settings', icon: CogIcon, path: '/admin/settings' },
  ];

  const navItems = user && user.role === 'staff'
    ? baseNavItems.filter(item => item.name !== 'User Management' && item.name !== 'Staff Management' && item.name !== 'Fee Structure' && item.name !== 'Settings' && item.name !== 'Fee Reports')
    : baseNavItems.filter(item => item.name !== 'Attendance' && item.name !== 'Students' && item.name !== 'Fee Management' && item.name !== 'Communications');

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 fixed left-0 top-0 overflow-y-auto">
      <div className="flex items-center justify-center h-16 border-b border-gray-200">
        <h1 className="text-xl font-bold text-primary">School Management</h1>
      </div>

      <div className="p-4 border-b border-gray-200">
        {user && (
            <div className="flex items-center">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                    <UserCircleIcon className="h-8 w-8 text-gray-500" />
                </div>
                <div className="ml-3">
                    <p className="text-sm font-medium text-gray-700">{user.fullName}</p>
                    <p className="text-xs font-medium text-gray-500 capitalize">{user.role}</p>
                </div>
            </div>
        )}
      </div>

      <nav className="mt-4">
        <div className="px-2 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${isActive(item.path)}`}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          ))}
        </div>

        <div className="px-2 mt-8">
          <button
            onClick={logout}
            className="group flex items-center px-2 py-2 text-sm font-medium rounded-md text-red-600 hover:bg-red-100 w-full"
          >
            <ArrowLeftOnRectangleIcon className="mr-3 h-5 w-5" />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;