import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  Users, GraduationCap, BookOpen, CalendarCheck,
  Clock, CheckCircle, AlertCircle, TrendingUp,
  MessageSquare, FileText, UserCheck, Bell
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';
import { Link } from 'react-router-dom';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState({
    pendingTasks: { ungraded: 0, leaveRequests: 0, queries: 0 },
    todayClasses: [],
    recentQueries: [],
    stats: { totalStudents: 0, totalClasses: 0, attendanceRate: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/teachers/dashboard');
      setDashboard(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-900">{loading ? '...' : value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  const TaskItem = ({ label, count, icon: Icon, color, path }) => (
    <Link to={path}>
      <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={14} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-900">{label}</p>
          <p className="text-xs text-gray-500">{count} pending</p>
        </div>
        {count > 0 && (
          <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
            {count}
          </span>
        )}
      </div>
    </Link>
  );

  const ClassItem = ({ subject, class: className, time, room, students }) => (
    <div className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
      <div className="w-16 text-center">
        <p className="text-xs font-medium text-gray-600">{time}</p>
      </div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{subject}</p>
        <p className="text-xs text-gray-500">Class {className} • Room {room}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-medium text-gray-700">{students} students</p>
        <Link to="/teacher/attendance">
          <button className="text-xs text-blue-600 hover:text-blue-700">Mark Attendance</button>
        </Link>
      </div>
    </div>
  );

  return (
    <AppLayout title="Teacher Dashboard">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || 'Teacher'}! 👋
          </h2>
          <p className="text-gray-500">Here's your teaching summary for today.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            label="My Students" 
            value={dashboard.stats.totalStudents} 
            icon={Users} 
            color="bg-blue-500"
          />
          <StatCard 
            label="My Classes" 
            value={dashboard.stats.totalClasses} 
            icon={BookOpen} 
            color="bg-emerald-500"
          />
          <StatCard 
            label="Attendance Rate" 
            value={`${dashboard.stats.attendanceRate || 0}%`} 
            icon={UserCheck} 
            color="bg-purple-500"
          />
          <StatCard 
            label="Pending Tasks" 
            value={dashboard.pendingTasks?.ungraded + dashboard.pendingTasks?.leaveRequests || 0} 
            icon={Clock} 
            color="bg-amber-500"
            subtitle={`${dashboard.pendingTasks?.ungraded || 0} ungraded`}
          />
        </div>

        {/* Pending Tasks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <TaskItem 
            label="Ungraded Assignments" 
            count={dashboard.pendingTasks?.ungraded || 0}
            icon={FileText}
            color="bg-orange-500"
            path="/teacher/submissions"
          />
          <TaskItem 
            label="Pending Leave Requests" 
            count={dashboard.pendingTasks?.leaveRequests || 0}
            icon={CalendarCheck}
            color="bg-red-500"
            path="/teacher/leave"
          />
          <TaskItem 
            label="Student Queries" 
            count={dashboard.pendingTasks?.queries || 0}
            icon={MessageSquare}
            color="bg-blue-500"
            path="/teacher/communication"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Today's Classes */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-blue-500" />
                  <h3 className="font-semibold text-gray-900">Today's Classes</h3>
                </div>
                <Link to="/teacher/timetable">
                  <button className="text-sm text-blue-600 hover:text-blue-700">View Full Timetable →</button>
                </Link>
              </div>
              <div className="p-4 space-y-3">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : dashboard.todayClasses?.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No classes scheduled for today 🎉
                  </div>
                ) : (
                  dashboard.todayClasses.map((class_, index) => (
                    <ClassItem key={index} {...class_} />
                  ))
                )}
              </div>
            </div>

            {/* Recent Student Queries */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageSquare size={18} className="text-purple-500" />
                  <h3 className="font-semibold text-gray-900">Recent Student Queries</h3>
                </div>
                <Link to="/teacher/communication">
                  <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
                </Link>
              </div>
              <div className="p-4 space-y-3">
                {loading ? (
                  Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : dashboard.recentQueries?.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No recent queries from students
                  </div>
                ) : (
                  dashboard.recentQueries.slice(0, 5).map((query, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <span className="text-xs font-bold text-purple-600">
                          {query.student?.charAt(0) || 'S'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{query.student}</p>
                        <p className="text-xs text-gray-500 truncate">{query.message}</p>
                      </div>
                      <span className="text-xs text-gray-400">{formatDate(query.date)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Quick Actions</h3>
              </div>
              <div className="p-4 space-y-2">
                <Link to="/teacher/attendance">
                  <button className="w-full text-left px-4 py-2.5 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-3">
                    <UserCheck size={16} className="text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">Take Attendance</span>
                  </button>
                </Link>
                <Link to="/teacher/grade-entry">
                  <button className="w-full text-left px-4 py-2.5 bg-green-50 hover:bg-green-100 rounded-lg transition-colors flex items-center gap-3">
                    <FileText size={16} className="text-green-600" />
                    <span className="text-sm font-medium text-gray-700">Enter Grades</span>
                  </button>
                </Link>
                <Link to="/teacher/assignments/create">
                  <button className="w-full text-left px-4 py-2.5 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors flex items-center gap-3">
                    <BookOpen size={16} className="text-purple-600" />
                    <span className="text-sm font-medium text-gray-700">Create Assignment</span>
                  </button>
                </Link>
                <Link to="/teacher/communication">
                  <button className="w-full text-left px-4 py-2.5 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors flex items-center gap-3">
                    <MessageSquare size={16} className="text-amber-600" />
                    <span className="text-sm font-medium text-gray-700">Send Message</span>
                  </button>
                </Link>
              </div>
            </div>

            {/* Announcements */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                <Bell size={18} className="text-amber-500" />
                <h3 className="font-semibold text-gray-900">Quick Announcements</h3>
              </div>
              <div className="p-4">
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <p className="text-sm text-gray-700">Staff meeting tomorrow at 3:00 PM</p>
                  <p className="text-xs text-gray-400 mt-1">Important: Please attend</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}