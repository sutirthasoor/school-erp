import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  Calendar, Clock, BookOpen, Award, 
  TrendingUp, Bell, CheckCircle, FileText,
  IndianRupee, User, ChevronRight, AlertCircle
} from 'lucide-react';
import { formatDate, formatDateTime } from '../../../utils/helpers';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState({
    todayTimetable: [],
    upcomingAssignments: [],
    recentGrades: [],
    announcements: [],
    attendance: { present: 0, total: 0, percentage: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/students/dashboard');
      setDashboard(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const QuickStat = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon size={18} className="text-white" />
        </div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-lg font-bold text-gray-900">{loading ? '...' : value}</p>
        </div>
      </div>
    </div>
  );

  const TimetableItem = ({ subject, time, room, teacher }) => (
    <div className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors">
      <div className="w-16 text-center">
        <p className="text-xs font-medium text-gray-600">{time}</p>
      </div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{subject}</p>
        <p className="text-xs text-gray-500">Room: {room} • {teacher}</p>
      </div>
      <span className="px-2 py-0.5 bg-blue-200 text-blue-700 rounded-full text-xs font-medium">
        Today
      </span>
    </div>
  );

  const AssignmentItem = ({ title, subject, dueDate, status }) => (
    <div className="flex items-center gap-4 p-3 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-shadow">
      <div className={`w-1.5 h-12 rounded-full ${status === 'submitted' ? 'bg-green-500' : 'bg-orange-500'}`} />
      <div className="flex-1">
        <p className="font-medium text-gray-900">{title}</p>
        <p className="text-xs text-gray-500">{subject} • Due: {formatDate(dueDate)}</p>
      </div>
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
        status === 'submitted' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
      }`}>
        {status === 'submitted' ? 'Submitted' : 'Pending'}
      </span>
    </div>
  );

  return (
    <AppLayout title="Dashboard">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || 'Student'}! 👋
          </h2>
          <p className="text-gray-500">Here's your learning summary for today.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <QuickStat 
            label="Attendance" 
            value={`${dashboard.attendance.percentage || 0}%`}
            icon={Calendar}
            color="bg-blue-500"
          />
          <QuickStat 
            label="Assignments" 
            value={dashboard.upcomingAssignments?.length || 0}
            icon={BookOpen}
            color="bg-emerald-500"
          />
          <QuickStat 
            label="Average Grade" 
            value={dashboard.recentGrades?.avg || 'N/A'}
            icon={Award}
            color="bg-purple-500"
          />
          <QuickStat 
            label="Announcements" 
            value={dashboard.announcements?.length || 0}
            icon={Bell}
            color="bg-amber-500"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Today's Timetable */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-blue-500" />
                  <h3 className="font-semibold text-gray-900">Today's Timetable</h3>
                </div>
                <Link to="/student/timetable">
                  <button className="text-sm text-blue-600 hover:text-blue-700">View Full →</button>
                </Link>
              </div>
              <div className="p-4 space-y-3">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : dashboard.todayTimetable?.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No classes scheduled for today 🎉
                  </div>
                ) : (
                  dashboard.todayTimetable.map((item, index) => (
                    <TimetableItem key={index} {...item} />
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Assignments */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-orange-500" />
                  <h3 className="font-semibold text-gray-900">Upcoming Assignments</h3>
                </div>
                <Link to="/student/assignments">
                  <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
                </Link>
              </div>
              <div className="p-4 space-y-3">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : dashboard.upcomingAssignments?.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No pending assignments. Great job! 🎉
                  </div>
                ) : (
                  dashboard.upcomingAssignments.map((item, index) => (
                    <AssignmentItem key={index} {...item} />
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Recent Grades */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <Award size={18} className="text-purple-500" />
                <h3 className="font-semibold text-gray-900">Recent Grades</h3>
              </div>
              <div className="p-4 space-y-3">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : dashboard.recentGrades?.data?.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No grades available yet
                  </div>
                ) : (
                  dashboard.recentGrades?.data?.slice(0, 5).map((grade, index) => (
                    <div key={index} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{grade.subject}</p>
                        <p className="text-xs text-gray-500">{grade.exam}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">{grade.marks}/{grade.total}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          grade.grade === 'A' ? 'bg-green-100 text-green-700' :
                          grade.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                          grade.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {grade.grade}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Announcements */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <Bell size={18} className="text-amber-500" />
                <h3 className="font-semibold text-gray-900">Announcements</h3>
              </div>
              <div className="p-4 space-y-3">
                {loading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : dashboard.announcements?.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No new announcements
                  </div>
                ) : (
                  dashboard.announcements.slice(0, 3).map((announcement, index) => (
                    <div key={index} className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                      <p className="text-sm font-medium text-gray-900">{announcement.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{announcement.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{formatDate(announcement.date)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Link to="/student/timetable">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer text-center">
              <Calendar size={24} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">My Timetable</p>
            </div>
          </Link>
          <Link to="/student/gradebook">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-purple-200 transition-all cursor-pointer text-center">
              <Award size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Gradebook</p>
            </div>
          </Link>
          <Link to="/student/attendance">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all cursor-pointer text-center">
              <CheckCircle size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Attendance</p>
            </div>
          </Link>
          <Link to="/student/resources">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-amber-200 transition-all cursor-pointer text-center">
              <BookOpen size={24} className="text-amber-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Resources</p>
            </div>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}