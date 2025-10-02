import React from 'react';
import Header from './Header';

const PageContent = ({ title, children }) => {
  return (
    <div className="flex-1 flex flex-col overflow-hidden ml-64">
      <Header title={title} />
      <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
        {children}
      </main>
    </div>
  );
};

export default PageContent;
