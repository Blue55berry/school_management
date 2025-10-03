// components/Staff/ParentCommunication.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../Layout/Sidebar';
import PageContent from '../Layout/PageContent';

const ParentCommunication = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [student, setStudent] = useState(null);
  const [parents, setParents] = useState([]);
  const [communications, setCommunications] = useState([]);
  const [showNewForm, setShowNewForm] = useState(false);
  const [formData, setFormData] = useState({
    parentId: '',
    communicationType: 'phone',
    subject: '',
    message: '',
    status: 'completed'
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError('');
        
        // Fetch student details
        const studentRes = await api.get(`/students/${studentId}`);
        setStudent(studentRes.data.data);
        
        // Set parents from student data
        if (studentRes.data.data.parents && studentRes.data.data.parents.length > 0) {
          setParents(studentRes.data.data.parents);
          // Set default parent ID for new communication
          setFormData(prev => ({
            ...prev,
            parentId: studentRes.data.data.parents[0].id
          }));
        }
        
        // Fetch communication logs
        const commsRes = await api.get(`/communications/student/${studentId}`);
        setCommunications(commsRes.data.data);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError('Failed to load data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    if (studentId) {
      fetchData();
    }
  }, [studentId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      setError('');
      setSuccess('');
      
      // Create new communication log
      await api.post('/communications', {
        studentId,
        parentId: formData.parentId,
        communicationType: formData.communicationType,
        subject: formData.subject,
        message: formData.message,
        status: formData.status,
        communicationDate: new Date().toISOString()
      });
      
      // Reset form and refresh communication logs
      setFormData({
        parentId: parents.length > 0 ? parents[0].id : '',
        communicationType: 'phone',
        subject: '',
        message: '',
        status: 'completed'
      });
      
      setShowNewForm(false);
      setSuccess('Communication recorded successfully!');
      
      // Refresh communication logs
      const commsRes = await api.get(`/communications/student/${studentId}`);
      setCommunications(commsRes.data.data);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (error) {
      console.error('Error saving communication:', error);
      setError('Failed to save communication. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Parent Communications">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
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
            
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              {/* Student Information */}
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800">
                  Student Information
                </h2>
                <div className="mt-2 flex flex-col md:flex-row">
                  <div className="md:w-1/2">
                    <p><span className="font-medium">Name:</span> {student?.firstName} {student?.lastName}</p>
                    <p><span className="font-medium">Admission No:</span> {student?.admission_no}</p>
                    <p><span className="font-medium">Class:</span> {student?.class_name} - {student?.section_name}</p>
                  </div>
                  <div className="md:w-1/2 mt-2 md:mt-0">
                    <p><span className="font-medium">Parents:</span></p>
                    <ul className="ml-4 list-disc">
                      {parents.map(parent => (
                        <li key={parent.id}>
                          {parent.name} ({parent.relation}) - {parent.phone}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              
              {/* New Communication Form Button */}
              <div className="mb-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold text-gray-800">Communication Log</h2>
                <button
                  onClick={() => setShowNewForm(!showNewForm)}
                  className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark"
                >
                  {showNewForm ? 'Cancel' : 'New Communication'}
                </button>
              </div>
              
              {/* New Communication Form */}
              {showNewForm && (
                <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-medium text-gray-800 mb-4">Record New Communication</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Parent
                      </label>
                      <select
                        name="parentId"
                        value={formData.parentId}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                      >
                        <option value="">Select Parent</option>
                        {parents.map(parent => (
                          <option key={parent.id} value={parent.id}>
                            {parent.name} ({parent.relation})
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Communication Type
                      </label>
                      <select
                        name="communicationType"
                        value={formData.communicationType}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                      >
                        <option value="phone">Phone Call</option>
                        <option value="email">Email</option>
                        <option value="sms">SMS</option>
                        <option value="meeting">Meeting</option>
                        <option value="letter">Letter</option>
                      </select>
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                        placeholder="Subject of communication"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Message
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        rows="4"
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                        placeholder="Details of the communication"
                      ></textarea>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Status
                      </label>
                      <select
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        required
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring focus:ring-primary focus:ring-opacity-50"
                      >
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="follow_up_required">Follow-up Required</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
                    >
                      {isSaving ? 'Saving...' : 'Save Communication'}
                    </button>
                  </div>
                </form>
              )}
              
              {/* Communication Logs */}
              {communications.length === 0 ? (
                <div className="text-gray-500 text-center py-8">
                  No communication records found for this student.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Parent
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Subject
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {communications.map((comm) => (
                        <tr key={comm.id} className="hover:bg-gray-50 cursor-pointer"
                            onClick={() => {/* View communication details */}}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {new Date(comm.communication_date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {comm.parent_name}
                            </div>
                            <div className="text-xs text-gray-500">
                              {comm.parent_relation}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                              ${comm.communication_type === 'phone' ? 'bg-blue-100 text-blue-800' : ''}
                              ${comm.communication_type === 'email' ? 'bg-purple-100 text-purple-800' : ''}
                              ${comm.communication_type === 'sms' ? 'bg-green-100 text-green-800' : ''}
                              ${comm.communication_type === 'meeting' ? 'bg-yellow-100 text-yellow-800' : ''}
                              ${comm.communication_type === 'letter' ? 'bg-gray-100 text-gray-800' : ''}
                            `}>
                              {comm.communication_type}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 truncate max-w-xs">
                              {comm.subject}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                              ${comm.status === 'completed' ? 'bg-green-100 text-green-800' : ''}
                              ${comm.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                              ${comm.status === 'follow_up_required' ? 'bg-red-100 text-red-800' : ''}
                            `}>
                              {comm.status.replace(/_/g, ' ')}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </PageContent>
    </div>
  );
};

export default ParentCommunication;
