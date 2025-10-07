// App.js
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useParams,
  useLocation,
  useNavigate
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
import AttendanceReport from "./components/Admin/AttendanceReport";

// Staff Components
import StaffDashboard from "./components/Staff/Dashboard";
import StudentList from "./components/Staff/StudentList";
import StudentForm from "./components/Staff/StudentForm";
import StudentDetails from "./components/Staff/StudentDetails";
import AttendanceManagement from "./components/Staff/AttendanceManagement";
import CommunicationOverview from "./components/Staff/CommunicationOverview";
import AttendanceSelector from "./components/Staff/AttendanceSelector";
import ParentCommunication from "./components/Staff/ParentCommunication";
import StudentFeeManagement from "./components/Staff/StudentFeeManagement";
import FeeStructureManagement from "./components/Admin/FeeStructureManagement";

// New Student Mark Management Components
import MarksManagementPage from "./components/Staff/MarksManagementPage";
import MarksDashboard from "./components/Staff/MarksDashboard";
import StudentMarkManagement from "./components/Staff/StudentMarkManagement";
import ExamResultsNotification from "./components/Staff/ExamResultsNotification";
import MarksDetailViewer from "./components/Staff/MarksDetailViewer";

// Wrapper for MarksDetailViewer
const MarksDetailWrapper = () => {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const classId = queryParams.get('classId');
  
  const handleBack = () => {
    navigate('/staff/marks');
  };
  
  return (
    <MarksDetailViewer 
      examId={examId} 
      classId={classId} 
      onBack={handleBack} 
    />
  );
};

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
          <Route
            path="/admin/attendance-report"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AttendanceReport />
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
            path="/staff/students/view/:id"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StudentDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/attendance"
            element={
              <ProtectedRoute allowedRoles={["staff"]}>
                <AttendanceSelector />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/attendance/:classId/:sectionId"
            element={
              <ProtectedRoute allowedRoles={["staff"]}>
                <AttendanceManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/communications"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <CommunicationOverview />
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
          
          {/* New Student Marks Management Routes */}
          <Route
            path="/staff/marks"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <MarksDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/marks/manage"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <MarksManagementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/marks/upload"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <StudentMarkManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/marks/notifications"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <ExamResultsNotification />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff/marks/exam/:examId"
            element={
              <ProtectedRoute allowedRoles={["staff", "admin"]}>
                <MarksDetailWrapper />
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
