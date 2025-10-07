import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const StudentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [error, setError] = useState('');
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dob: '',
    gender: '',
    blood_group: '',
    address: '',
    city: '',
    state: '',
    postal_code: '',
    country: 'India',
    phone_number: '',
    email: '',
    admission_date: new Date().toISOString().split('T')[0],
    admission_no: '',
    register_number: '',
    current_class_id: '',
    current_section_id: '',
    parents: [
      {
        relation: 'father',
        name: '',
        occupation: '',
        phone: '',
        email: '',
        address: '',
        is_primary_contact: true
      }
    ]
  });

  useEffect(() => {
    // Fetch available classes and sections
    const fetchClassesAndSections = async () => {
      try {
        const [classesRes, sectionsRes] = await Promise.all([
          api.get('/classes'),
          api.get('/classes/sections')
        ]);

        if (classesRes.data.success) {
          setClasses(classesRes.data.data);
        } else {
          console.error('Failed to fetch classes');
        }

        if (sectionsRes.data.success) {
          setSections(sectionsRes.data.data);
        } else {
          console.error('Failed to fetch sections');
        }
      } catch (error) {
        console.error('Error fetching classes and sections:', error);
      }
    };
    
    fetchClassesAndSections();
    
    if (isEditMode) {
      fetchStudentData();
    }
  }, [id, isEditMode]);
  
  const fetchStudentData = async () => {
    try {
      const response = await api.get(`/students/${id}`);
      
      if (response.data.success) {
        const student = response.data.data;
        
        // Format parents data
        const parents = student.parents || [];
        if (parents.length === 0) {
          parents.push({
            relation: 'father',
            name: '',
            occupation: '',
            phone: '',
            email: '',
            address: '',
            is_primary_contact: true
          });
        }
        
        setFormData({
          ...student,
          parents
        });
      } else {
        setError('Failed to load student data');
      }
    } catch (error) {
      console.error('Error fetching student:', error);
      setError('Error loading student data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };
  
  const handleParentChange = (index, e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    
    setFormData((prevData) => {
      const updatedParents = [...prevData.parents];
      updatedParents[index] = {
        ...updatedParents[index],
        [name]: newValue
      };
      
      return {
        ...prevData,
        parents: updatedParents
      };
    });
  };
  
  const addParent = () => {
    setFormData((prevData) => ({
      ...prevData,
      parents: [
        ...prevData.parents,
        {
          relation: 'mother',
          name: '',
          occupation: '',
          phone: '',
          email: '',
          address: '',
          is_primary_contact: false
        }
      ]
    }));
  };
  
  const removeParent = (index) => {
    if (formData.parents.length === 1) {
      return; // Keep at least one parent
    }
    
    setFormData((prevData) => {
      const updatedParents = [...prevData.parents];
      updatedParents.splice(index, 1);
      return {
        ...prevData,
        parents: updatedParents
      };
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      if (isEditMode) {
        await api.put(`/students/${id}`, formData);
      } else {
        await api.post('/students', formData);
      }
      
      navigate('/staff/students');
    } catch (error) {
      console.error('Error saving student:', error);
      setError(error.response?.data?.message || 'Failed to save student data');
    }
  };
  
  // Get available sections for selected class
  const filteredSections = sections.filter(
    section => section.class_id === parseInt(formData.current_class_id)
  );
  
  if (isLoading) {
    return (
      <div className="flex">
        <Sidebar />
        <PageContent title={isEditMode ? 'Edit Student' : 'Add New Student'}>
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
      <PageContent title={isEditMode ? 'Edit Student' : 'Add New Student'}>
        {error && (
          <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
            <p>{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  required
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  required
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="dob" className="block text-sm font-medium text-gray-700 mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  id="dob"
                  name="dob"
                  required
                  value={formData.dob}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
                  Gender *
                </label>
                <select
                  id="gender"
                  name="gender"
                  required
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="blood_group" className="block text-sm font-medium text-gray-700 mb-1">
                  Blood Group
                </label>
                <select
                  id="blood_group"
                  name="blood_group"
                  value={formData.blood_group || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                >
                  <option value="">Select Blood Group</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
              
              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  id="phone_number"
                  name="phone_number"
                  value={formData.phone_number || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div className="md:col-span-2 lg:col-span-3">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  rows="2"
                  value={formData.address || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                ></textarea>
              </div>
              
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                  State
                </label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="postal_code" className="block text-sm font-medium text-gray-700 mb-1">
                  Postal Code
                </label>
                <input
                  type="text"
                  id="postal_code"
                  name="postal_code"
                  value={formData.postal_code || ''}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
            </div>
          </div>
          
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Academic Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label htmlFor="admission_date" className="block text-sm font-medium text-gray-700 mb-1">
                  Admission Date *
                </label>
                <input
                  type="date"
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="admission_no" className="block text-sm font-medium text-gray-700 mb-1">
                  Admission Number *
                </label>
                <input
                  type="text"
                  id="admission_no"
                  name="admission_no"
                  required
                  value={formData.admission_no}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="register_number" className="block text-sm font-medium text-gray-700 mb-1">
                  Register Number
                </label>
                <input
                  type="text"
                  id="register_number"
                  name="register_number"
                  value={formData.register_number}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>
              
              <div>
                <label htmlFor="current_class_id" className="block text-sm font-medium text-gray-700 mb-1">
                  Class *
                </label>
                <select
                  id="current_class_id"
                  name="current_class_id"
                  required
                  value={formData.current_class_id}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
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
                <label htmlFor="current_section_id" className="block text-sm font-medium text-gray-700 mb-1">
                  Section *
                </label>
                <select
                  id="current_section_id"
                  name="current_section_id"
                  required
                  value={formData.current_section_id}
                  onChange={handleInputChange}
                  className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                  disabled={!formData.current_class_id}
                >
                  <option value="">Select Section</option>
                  {filteredSections.map(section => (
                    <option key={section.id} value={section.id}>
                      {section.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">Parent/Guardian Information</h2>
              <button
                type="button"
                onClick={addParent}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                Add Parent/Guardian
              </button>
            </div>
            
            {formData.parents.map((parent, index) => (
              <div key={index} className="mb-8 p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-md font-medium text-gray-700">
                    Parent/Guardian #{index + 1}
                  </h3>
                  {formData.parents.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeParent(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Relationship *
                    </label>
                    <select
                      name="relation"
                      required
                      value={parent.relation}
                      onChange={(e) => handleParentChange(index, e)}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                    >
                      <option value="father">Father</option>
                      <option value="mother">Mother</option>
                      <option value="guardian">Guardian</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={parent.name}
                      onChange={(e) => handleParentChange(index, e)}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Occupation
                    </label>
                    <input
                      type="text"
                      name="occupation"
                      value={parent.occupation || ''}
                      onChange={(e) => handleParentChange(index, e)}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      name="phone"
                      required
                      value={parent.phone}
                      onChange={(e) => handleParentChange(index, e)}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={parent.email || ''}
                      onChange={(e) => handleParentChange(index, e)}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Primary Contact
                    </label>
                    <div className="flex items-center mt-2">
                      <input
                        type="checkbox"
                        name="is_primary_contact"
                        checked={parent.is_primary_contact}
                        onChange={(e) => handleParentChange(index, e)}
                        className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-600">
                        Mark as primary contact
                      </span>
                    </div>
                  </div>
                  
                  <div className="md:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <textarea
                      name="address"
                      rows="2"
                      value={parent.address || ''}
                      onChange={(e) => handleParentChange(index, e)}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary sm:text-sm"
                    ></textarea>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="mt-6 flex items-center justify-end gap-x-6">
              <button
                type="button"
                onClick={() => navigate('/staff/students')}
                className="text-sm font-semibold leading-6 text-gray-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                {isEditMode ? 'Update Student' : 'Save Student'}
              </button>
            </div>
          </div>
        </form>
      </PageContent>
    </div>
  );
};

export default StudentForm;
