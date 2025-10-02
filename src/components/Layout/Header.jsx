import React from 'react';
import { Bars3Icon, BellIcon } from '@heroicons/react/24/outline';

const Header = ({ title, onSidebarToggle }) => {
  return (
    <header className="bg-white shadow h-16 flex items-center px-6">
      <button
        type="button"
        className="lg:hidden text-gray-500 hover:text-gray-700 focus:outline-none"
        onClick={onSidebarToggle}
      >
        <Bars3Icon className="h-6 w-6" />
      </button>
      
      <div className="flex-1 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
        </div>
        
        <div className="flex items-center">
          <button
            type="button"
            className="p-1 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            <span className="sr-only">View notifications</span>
            <BellIcon className="h-6 w-6" />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
