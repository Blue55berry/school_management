// components/Staff/Dashboard.jsx
import React, { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import {
  UserGroupIcon,
  CalendarIcon,
  ChartBarIcon,
  ClipboardDocumentCheckIcon,
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import AuthContext from "../../context/AuthContext";
import api from "../../api";
import Sidebar from "../Layout/Sidebar";
import PageContent from "../Layout/PageContent";

const TeacherDashboard = () => {
  const { user } = useContext(AuthContext);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    absentToday: 0,
    classes: [],
    recentCommunications: [],
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true);

        // Fetch assigned classes
        const classesRes = await api.get("/teacher-classes");

        // Fetch today's attendance stats
        const today = new Date().toISOString().split("T")[0];
        const attendanceRes = await api.get(`/attendance/summary/${today}`); // Fetch recent communications
        const communicationsRes = await api.get("/communications/recent");

        setStats({
          totalStudents: attendanceRes.data.total_students || 0,
          presentToday: attendanceRes.data.present_count || 0,
          absentToday: attendanceRes.data.absent_count || 0,
          classes: classesRes.data.data || [],
          recentCommunications: communicationsRes.data.data || [],
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="flex">
      <Sidebar />
      <PageContent title="Teacher Dashboard">
        <div className="mb-6">
          <div className="text-xl font-semibold text-gray-800">
            Welcome back, {user?.fullName || "Teacher"}
          </div>
          <p className="text-gray-600">
            Here's what's happening with your classes today.
          </p>
        </div>
        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-success shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Student Marks
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    Manage Exam Results
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-graduation-cap fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
            <div className="card-footer bg-transparent border-0">
              <Link
                to="/staff/marks"
                className="btn btn-success btn-sm btn-block"
              >
                Manage Marks
              </Link>
            </div>
          </div>
        </div>
 
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 text-blue-500">
                    <UserGroupIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">
                      Total Students
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {stats.totalStudents}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 text-green-500">
                    <CalendarIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">
                      Present Today
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {stats.presentToday}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-red-100 text-red-500">
                    <ClipboardDocumentCheckIcon className="h-8 w-8" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 uppercase font-semibold">
                      Absent Today
                    </p>
                    <p className="text-2xl font-bold text-gray-800">
                      {stats.absentToday}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* My Classes */}
            <div className="bg-white rounded-lg shadow mb-6">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800">
                  My Classes
                </h2>
              </div>

              <div className="p-6">
                {stats.classes.length === 0 ? (
                  <p className="text-gray-500">
                    No classes assigned to you yet.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {stats.classes.map((classItem) => (
                      <div key={classItem.id} className="border rounded-lg p-4">
                        <h3 className="font-medium text-lg">
                          {classItem.class_name} - {classItem.section_name}
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                          {classItem.student_count} Students
                        </p>

                        <div className="flex space-x-2">
                          <Link
                            to={`/staff/attendance/${classItem.class_id}/${classItem.section_id}`}
                            className="text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200"
                          >
                            Attendance
                          </Link>
                          <Link
                            to={`/staff/students/class/${classItem.class_id}/${classItem.section_id}`}
                            className="text-sm px-3 py-1 bg-green-100 text-green-700 rounded-md hover:bg-green-200"
                          >
                            Students
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent Communications */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-800">
                  Recent Communications
                </h2>
              </div>

              <div className="divide-y divide-gray-200">
                {stats.recentCommunications.length === 0 ? (
                  <p className="p-6 text-gray-500">No recent communications.</p>
                ) : (
                  stats.recentCommunications.map((comm) => (
                    <div key={comm.id} className="px-6 py-4">
                      <div className="flex items-start">
                        <div className="flex-shrink-0">
                          <ChatBubbleLeftRightIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <div className="ml-3 flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900">
                              {comm.student_name} ({comm.parent_relation}:{" "}
                              {comm.parent_name})
                            </p>
                            <p className="text-sm text-gray-500">
                              {new Date(
                                comm.communication_date
                              ).toLocaleDateString()}
                            </p>
                          </div>
                          <p className="text-sm text-gray-500">
                            {comm.subject}
                          </p>
                          <p className="mt-1 text-sm text-gray-900">
                            {comm.message && comm.message.length > 100
                              ? `${comm.message.substring(0, 100)}...`
                              : comm.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-200">
                <Link
                  to="/staff/communications"
                  className="text-sm font-medium text-primary hover:text-primary-dark"
                >
                  View all communications
                </Link>
              </div>
            </div>
          </>
        )}
      </PageContent>
    </div>
  );
};

export default TeacherDashboard;
