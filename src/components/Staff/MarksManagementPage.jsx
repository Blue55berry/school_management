import React, { useState } from 'react';

import StudentMarkManagement from './StudentMarkManagement';
import ExamResultsNotification from './ExamResultsNotification';

const MarksManagementPage = () => {
  const [activeTab, setActiveTab] = useState('marks');

  return (
    <div className="container-fluid">
      <h1 className="text-2xl mb-4 text-gray-800">Exam Results Management</h1>

      <div>
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('marks')}
              className={`${activeTab === 'marks' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              <i className="fas fa-table mr-2"></i> Manage Marks
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`${activeTab === 'notifications' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
            >
              <i className="fas fa-bell mr-2"></i> Send Notifications
            </button>
          </nav>
        </div>
        <div>
          <div className={activeTab === 'marks' ? 'block' : 'hidden'}>
            <StudentMarkManagement />
          </div>
          <div className={activeTab === 'notifications' ? 'block' : 'hidden'}>
            <ExamResultsNotification />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarksManagementPage;
