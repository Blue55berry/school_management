// components/Admin/StaffManagement.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon, 
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const StaffManagement = () => {
  const [staff, setStaff] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('add'); // 'add', 'edit', 'assign'
  const [currentStaffId, setCurrentStaffId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: '',
    role: 'staff'
  });
  const [assignClassData, setAssignClassData] = useState({
    classId: '',
    sectionId: '',
    academicYearId: '',
    isClassTeacher: false
  });
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [academicYears, setAcademicYears] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchStaff();
    fetchClasses();
    fetchAcademicYears();
  }, []);

  const fetchStaff = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/users?role=staff');
      setStaff(response.data.data);
    } catch (error) {
      console.error('Error fetching staff:', error);
      setError('Failed to fetch staff members');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await api.get('/classes');
      setClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSections = async (classId) => {
    try {
      const response = await api.get(`/classes/${classId}/sections`);
      setSections(response.data.data);
    } catch (error) {
      console.error('Error fetching sections:', error);
    }
  };

  const fetchAcademicYears = async () => {
    try {
      const response = await api.get('/academic-years');
      setAcademicYears(response.data.data);
    } catch (error) {
      console.error('Error fetching academic years:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAssignClassChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setAssignClassData(prev => ({
      ...prev,
      [name]: newValue
    }));
    
    // If class changed, fetch sections for that class
    if (name === 'classId') {
      fetchSections(value);
      setAssignClassData(prev => ({
        ...prev,
        sectionId: '' // Reset section when class changes
      }));
    }
  };

  const openAddModal = () => {
    setModalType('add');
    setFormData({
      username: '',
      password: '',
      fullName: '',
      email: '',
      phone: '',
      role: 'staff'
    });
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEditModal = (staffMember) => {
    setModalType('edit');
    setFormData({
      username: staffMember.username,
      fullName: staffMember.fullName,
      email: staffMember.email || '',
      phone: staffMember.phone || '',
      role: 'staff' // Always staff in this component
    });
    setCurrentStaffId(staffMember.id);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openAssignClassModal = (staffMember) => {
    setModalType('assign');
    setCurrentStaffId(staffMember.id);
    setAssignClassData({
      classId: '',
      sectionId: '',
      academicYearId: academicYears.find(year => year.is_current)?.id || '',
      isClassTeacher: false
    });
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      if (modalType === 'add') {
        // Create new staff
        await api.post('/users', formData);
        setSuccess('Staff member added successfully');
        setTimeout(() => {
          setShowModal(false);
          fetchStaff();
        }, 2000);
      } else if (modalType === 'edit') {
        // Update staff
        await api.put(`/users/${currentStaffId}`, {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone
        });
        setSuccess('Staff member updated successfully');
        setTimeout(() => {
          setShowModal(false);
          fetchStaff();
        }, 2000);
      }
    } catch (error) {
      console.error('Error saving staff:', error);
      setError(error.response?.data?.message || 'Failed to save staff member');
    }
  };

  const handleAssignClass = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    try {
      await api.post('/teacher-classes', {
        teacherId: currentStaffId,
        ...assignClassData
      });
      
      setSuccess('Class assigned successfully');
      setTimeout(() => {
        setShowModal(false);
      }, 2000);
    } catch (error) {
      console.error('Error assigning class:', error);
      setError(error.response?.data?.message || 'Failed to assign class');
    }
  };

  const resetPassword = async (staffId) => {
    if (!window.confirm('Are you sure you want to reset this staff member\'s password?')) {
      return;
    }
    
    try {
      await api.put(`/users/${staffId}/reset-password`, {
        newPassword: 'password123'
      });
      
      setSuccess('Password reset to "password123" successfully');
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (error) {
      console.error('Error resetting password:', error);
      setError('Failed to reset password');
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  const deleteStaff = async (staffId) => {
    if (!window.confirm('Are you sure you want to delete this staff member? This action cannot be undone.')) {
      return;
    }
    
    try {
      await api.delete(`/users/${staffId}`);
      setSuccess('Staff member deleted successfully');
      fetchStaff();
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (error) {
      console.error('Error deleting staff:', error);
      setError('Failed to delete staff member');
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  };

  // Filter staff based on search term
  const filteredStaff = staff.filter(staffMember => 
    staffMember.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    staffMember.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (staffMember.email && staffMember.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Staff Management">
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
              placeholder="Search staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
          
          <button
            onClick={openAddModal}
            className="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded flex items-center justify-center"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Staff
          </button>
        </div>
        
        {error && (
          <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
            <p>{error}</p>
          </div>
        )}
        
        {success && (
          <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
            <p>{success}</p>
          </div>
        )}
        
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            {filteredStaff.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">
                  {searchTerm ? 'No staff match your search.' : 'No staff members found. Add your first staff member!'}
                </p>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Staff Member
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Login
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStaff.map((staffMember) => (
                    <tr key={staffMember.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                            <span className="text-gray-500 font-medium">
                              {staffMember.fullName.split(' ').map(name => name.charAt(0)).join('')}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {staffMember.fullName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {staffMember.username}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {staffMember.email || 'No email provided'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {staffMember.phone || 'No phone provided'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {staffMember.last_login 
                          ? new Date(staffMember.last_login).toLocaleString() 
                          : 'Never logged in'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => openAssignClassModal(staffMember)}
                          className="text-primary hover:text-primary-dark mr-3"
                          title="Assign Class"
                        >
                          <AcademicCapIcon className="h-5 w-5 inline" />
                        </button>
                        <button
                          onClick={() => openEditModal(staffMember)}
                          className="text-indigo-600 hover:text-indigo-900 mr-3"
                          title="Edit Staff"
                        >
                          <PencilIcon className="h-5 w-5 inline" />
                        </button>
                        <button
                          onClick={() => resetPassword(staffMember.id)}
                          className="text-yellow-600 hover:text-yellow-900 mr-3"
                          title="Reset Password"
                        >
                          Reset Password
                        </button>
                        <button
                          onClick={() => deleteStaff(staffMember.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Staff"
                        >
                          <TrashIcon className="h-5 w-5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        
        {/* Modal for Add/Edit Staff */}
        {showModal && (modalType === 'add' || modalType === 'edit') && (
          <div className="fixed inset-0 overflow-y-auto z-50">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleSubmit}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      {modalType === 'add' ? 'Add Staff Member' : 'Edit Staff Member'}
                    </h3>
                    
                    {error && (
                      <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                        <p>{error}</p>
                      </div>
                    )}
                    
                    {success && (
                      <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
                        <p>{success}</p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          id="fullName"
                          name="fullName"
                          required
                          value={formData.fullName}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                      </div>
                      
                      {modalType === 'add' && (
                        <>
                          <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                              Username *
                            </label>
                            <input
                              type="text"
                              id="username"
                              name="username"
                              required
                              value={formData.username}
                              onChange={handleInputChange}
                              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                            />
                          </div>
                          
                          <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                              Password *
                            </label>
                            <input
                              type="password"
                              id="password"
                              name="password"
                              required={modalType === 'add'}
                              value={formData.password}
                              onChange={handleInputChange}
                              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                            />
                          </div>
                        </>
                      )}
                      
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                          Phone
                        </label>
                        <input
                          type="text"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      {modalType === 'add' ? 'Add Staff' : 'Update Staff'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
        
        {/* Modal for Assign Class */}
        {showModal && modalType === 'assign' && (
          <div className="fixed inset-0 overflow-y-auto z-50">
            <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
              <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
              </div>
              
              <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
              
              <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                <form onSubmit={handleAssignClass}>
                  <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                      Assign Class to Staff Member
                    </h3>
                    
                    {error && (
                      <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
                        <p>{error}</p>
                      </div>
                    )}
                    
                    {success && (
                      <div className="mb-4 bg-green-100 border-l-4 border-green-500 text-green-700 p-4">
                        <p>{success}</p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label htmlFor="academicYearId" className="block text-sm font-medium text-gray-700">
                          Academic Year *
                        </label>
                        <select
                          id="academicYearId"
                          name="academicYearId"
                          required
                          value={assignClassData.academicYearId}
                          onChange={handleAssignClassChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                          <option value="">Select Academic Year</option>
                          {academicYears.map(year => (
                            <option key={year.id} value={year.id}>
                              {year.year_name} {year.is_current && '(Current)'}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="classId" className="block text-sm font-medium text-gray-700">
                          Class *
                        </label>
                        <select
                          id="classId"
                          name="classId"
                          required
                          value={assignClassData.classId}
                          onChange={handleAssignClassChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                        >
                          <option value="">Select Class</option>
                          {classes.map(classItem => (
                            <option key={classItem.id} value={classItem.id}>
                              {classItem.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="sectionId" className="block text-sm font-medium text-gray-700">
                          Section *
                        </label>
                        <select
                          id="sectionId"
                          name="sectionId"
                          required
                          value={assignClassData.sectionId}
                          onChange={handleAssignClassChange}
                          className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                          disabled={!assignClassData.classId}
                        >
                          <option value="">Select Section</option>
                          {sections.map(section => (
                            <option key={section.id} value={section.id}>
                              {section.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      
                      <div className="flex items-center">
                        <input
                          id="isClassTeacher"
                          name="isClassTeacher"
                          type="checkbox"
                          checked={assignClassData.isClassTeacher}
                          onChange={handleAssignClassChange}
                          className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                        />
                        <label htmlFor="isClassTeacher" className="ml-2 block text-sm text-gray-700">
                          Assign as Class Teacher
                        </label>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary text-base font-medium text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Assign Class
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </PageContent>
    </div>
  );
};

export default StaffManagement;
