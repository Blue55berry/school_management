import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const StudentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [student, setStudent] = useState(null);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/students/${id}`);
        
        if (response.data.success) {
          setStudent(response.data.data);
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
    
    fetchStudentData();
  }, [id]);

  if (isLoading) {
    return (
      <div className="flex">
        <Sidebar />
        <PageContent title="Student Details">
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        </PageContent>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex">
        <Sidebar />
        <PageContent title="Student Details">
          <div className="mb-4 bg-red-100 border-l-4 border-red-500 text-red-700 p-4">
            <p>{error}</p>
          </div>
        </PageContent>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex">
        <Sidebar />
        <PageContent title="Student Details">
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Student not found.</p>
          </div>
        </PageContent>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title={`Student Details: ${student.firstName} ${student.lastName}`}>
        <div className="bg-white shadow-md rounded-lg overflow-hidden p-6">
          {/* Personal Information */}
          <div className="pb-6 border-b border-gray-200 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Full Name</p>
                <p className="mt-1 text-sm text-gray-900">{student.firstName} {student.lastName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Date of Birth</p>
                <p className="mt-1 text-sm text-gray-900">{student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Gender</p>
                <p className="mt-1 text-sm text-gray-900 capitalize">{student.gender || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Blood Group</p>
                <p className="mt-1 text-sm text-gray-900">{student.blood_group || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Phone Number</p>
                <p className="mt-1 text-sm text-gray-900">{student.phone_number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Email</p>
                <p className="mt-1 text-sm text-gray-900">{student.email || 'N/A'}</p>
              </div>
              <div className="md:col-span-2 lg:col-span-3">
                <p className="text-sm font-medium text-gray-700">Address</p>
                <p className="mt-1 text-sm text-gray-900">{student.address || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">City</p>
                <p className="mt-1 text-sm text-gray-900">{student.city || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">State</p>
                <p className="mt-1 text-sm text-gray-900">{student.state || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Postal Code</p>
                <p className="mt-1 text-sm text-gray-900">{student.postal_code || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Country</p>
                <p className="mt-1 text-sm text-gray-900">{student.country || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Academic Information */}
          <div className="pb-6 border-b border-gray-200 mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Academic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Admission Date</p>
                <p className="mt-1 text-sm text-gray-900">{student.admission_date ? new Date(student.admission_date).toLocaleDateString() : 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Admission Number</p>
                <p className="mt-1 text-sm text-gray-900">{student.admission_no || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Register Number</p>
                <p className="mt-1 text-sm text-gray-900">{student.register_number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Class</p>
                <p className="mt-1 text-sm text-gray-900">{student.class_name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Section</p>
                <p className="mt-1 text-sm text-gray-900">{student.section_name || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Parent/Guardian Information */}
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Parent/Guardian Information</h2>
            {student.parents && student.parents.length > 0 ? (
              student.parents.map((parent, index) => (
                <div key={index} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-md font-medium text-gray-700 mb-4">Parent/Guardian #{index + 1} ({parent.relation})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700">Full Name</p>
                      <p className="mt-1 text-sm text-gray-900">{parent.name || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Occupation</p>
                      <p className="mt-1 text-sm text-gray-900">{parent.occupation || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Phone Number</p>
                      <p className="mt-1 text-sm text-gray-900">{parent.phone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Email</p>
                      <p className="mt-1 text-sm text-gray-900">{parent.email || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700">Primary Contact</p>
                      <p className="mt-1 text-sm text-gray-900">{parent.is_primary_contact ? 'Yes' : 'No'}</p>
                    </div>
                    <div className="md:col-span-2 lg:col-span-3">
                      <p className="text-sm font-medium text-gray-700">Address</p>
                      <p className="mt-1 text-sm text-gray-900">{parent.address || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No parent/guardian information available.</p>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => navigate(-1)} // Go back to previous page
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Back
            </button>
          </div>
        </div>
      </PageContent>
    </div>
  );
};

export default StudentDetails;