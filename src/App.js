import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import Login from './components/Auth/Login';
import AdminDashboard from './components/Admin/Dashboard';
import UserManagement from './components/Admin/UserManagement';
import StaffDashboard from './components/Staff/Dashboard';
import StudentList from './components/Staff/StudentList';
import StudentForm from './components/Staff/StudentForm';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          
          {/* Redirect from root to appropriate dashboard */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Admin routes */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Staff routes */}
          <Route 
            path="/staff/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StaffDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/staff/students" 
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StudentList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/staff/students/add" 
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StudentForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/staff/students/edit/:id" 
            element={
              <ProtectedRoute allowedRoles={['staff', 'admin']}>
                <StudentForm />
              </ProtectedRoute>
            } 
          />
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <ToastContainer position="bottom-right" />
      </AuthProvider>
    </Router>
  );
}

export default App;
