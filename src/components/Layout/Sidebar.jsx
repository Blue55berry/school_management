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
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';

const Sidebar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname.startsWith(path) ? 'bg-primary text-white' : 'text-gray-700 hover:bg-gray-100';
  };

  // Admin navigation items
  const adminNav = [
    { name: 'Dashboard', icon: HomeIcon, path: '/admin/dashboard' },
    { name: 'User Management', icon: UserCircleIcon, path: '/admin/users' },
    { name: 'Students', icon: UserGroupIcon, path: '/admin/students' },
    { name: 'Classes', icon: DocumentTextIcon, path: '/admin/classes' },
    { name: 'Reports', icon: DocumentTextIcon, path: '/admin/reports' },
    { name: 'Settings', icon: CogIcon, path: '/admin/settings' },
  ];

  // Staff navigation items
  const staffNav = [
    { name: 'Dashboard', icon: HomeIcon, path: '/staff/dashboard' },
    { name: 'Students', icon: UserGroupIcon, path: '/staff/students' },
    { name: 'Attendance', icon: CalendarIcon, path: '/staff/attendance' },
    { name: 'Exams', icon: DocumentTextIcon, path: '/staff/exams' },
    { name: 'Fee Details', icon: CurrencyDollarIcon, path: '/staff/fees' },
  ];

  const navItems = user.role === 'admin' ? adminNav : staffNav;

  return (
    <div className="h-screen w-64 bg-white border-r border-gray-200 fixed left-0 top-0 overflow-y-auto">
      <div className="flex items-center justify-center h-16 border-b border-gray-200">
        <h1 className="text-xl font-bold text-primary">School Management</h1>
      </div>
      
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
            <UserCircleIcon className="h-8 w-8 text-gray-500" />
          </div>
          <div className="ml-3">
            <p className="text-sm font-medium text-gray-700">{user.fullName}</p>
            <p className="text-xs font-medium text-gray-500 capitalize">{user.role}</p>
          </div>
        </div>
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
