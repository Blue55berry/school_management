// App.js
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/Auth/ProtectedRoute";

// Auth
import Login from "./components/Auth/Login";

// Admin Components
import AdminDashboard from "./components/Admin/Dashboard";
import UserManagement from "./components/Admin/UserManagement";
import StaffManagement from "./components/Admin/StaffManagement";

// Staff Components
import StaffDashboard from "./components/Staff/Dashboard";
import StudentList from "./components/Staff/StudentList";
import StudentForm from "./components/Staff/StudentForm";
import AttendanceManagement from "./components/Staff/AttendanceManagement";
import AttendanceSelector from "./components/Staff/AttendanceSelector";
import ParentCommunication from "./components/Staff/ParentCommunication";
import StudentFeeManagement from "./components/Staff/StudentFeeManagement";
import FeeStructureManagement from "./components/Admin/FeeStructureManagement";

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
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <StaffManagement />
              </ProtectedRoute>
            }
          />
          {/* Staff routes */}
          <Route
            path="/staff/dashboard"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/student-fee/:studentId"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StudentFeeManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/fee-structure"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FeeStructureManagement />
              </ProtectedRoute>
            }
          />
          {/* <Route
            path="/admin/fee-reports"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <FeeReports />
              </ProtectedRoute>
            }
          /> */}
          <Route
            path="/staff/students"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StudentList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/students/add"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StudentForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/students/edit/:id"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StudentForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/attendance"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <AttendanceSelector />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/attendance/:classId/:sectionId"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <AttendanceManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/communications/student/:studentId"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <ParentCommunication />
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
