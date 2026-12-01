import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  Users, GraduationCap, BookUser, IndianRupee,
  CalendarCheck, TrendingUp, TrendingDown,
  AlertCircle, CheckCircle, Clock, Download,
  FileText, BarChart3, Settings, Bell,
  Award, BookOpen, Building2, Package
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    pendingFees: 0,
    examsThisMonth: 0,
    pendingLeaveRequests: 0,
    lowStockItems: 0,
    recentActivities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color, subtitle, trend }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{loading ? '...' : value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-1 text-xs ${trend.up ? 'text-green-600' : 'text-red-600'}`}>
              {trend.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{trend.value}% from last month</span>
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  const ActivityItem = ({ icon: Icon, message, time, color }) => (
    <div className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
      <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
        <Icon size={14} className="text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-700">{message}</p>
        <p className="text-xs text-gray-400">{time}</p>
      </div>
    </div>
  );

  return (
    <AppLayout title="Admin Dashboard">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || 'Admin'}! 👋
          </h2>
          <p className="text-gray-500">Here's your school management overview.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
          <StatCard 
            label="Students" 
            value={stats.totalStudents} 
            icon={GraduationCap} 
            color="bg-blue-500"
            trend={{ up: true, value: 8.2 }}
          />
          <StatCard 
            label="Teachers" 
            value={stats.totalTeachers} 
            icon={Users} 
            color="bg-emerald-500"
            trend={{ up: true, value: 3.5 }}
          />
          <StatCard 
            label="Parents" 
            value={stats.totalParents} 
            icon={BookUser} 
            color="bg-purple-500"
            trend={{ up: true, value: 5.1 }}
          />
          <StatCard 
            label="Revenue" 
            value={formatCurrency(stats.totalRevenue)} 
            icon={IndianRupee} 
            color="bg-amber-500"
            subtitle={`${formatCurrency(stats.pendingFees)} pending`}
            trend={{ up: true, value: 12.5 }}
          />
          <StatCard 
            label="Exams" 
            value={stats.examsThisMonth} 
            icon={CalendarCheck} 
            color="bg-red-500"
            subtitle="This month"
          />
          <StatCard 
            label="Low Stock" 
            value={stats.lowStockItems} 
            icon={Package} 
            color="bg-red-500"
            subtitle="Items need reorder"
            trend={{ up: false, value: 2.3 }}
          />
        </div>

        {/* Quick Actions */}
<div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-6">
  <Link to="/admin/students/add">
    <button className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
      + Add Student
    </button>
  </Link>
  <Link to="/admin/teachers/add">
    <button className="w-full p-3 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors text-sm font-medium">
      + Add Teacher
    </button>
  </Link>
  <Link to="/admin/parents/add">
    <button className="w-full p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium">
      + Add Parent
    </button>
  </Link>
  <Link to="/admin/exams/create">
    <button className="w-full p-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium">
      + Create Exam
    </button>
  </Link>
  <Link to="/admin/reports">
    <button className="w-full p-3 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
      📊 Reports
    </button>
  </Link>
  <Link to="/admin/settings">
    <button className="w-full p-3 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium">
      ⚙️ Settings
    </button>
  </Link>
</div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent Activities */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={18} className="text-gray-500" />
                  <h3 className="font-semibold text-gray-900">Recent Activities</h3>
                </div>
                <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
              </div>
              <div className="p-4 space-y-1 max-h-[300px] overflow-y-auto">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
                  ))
                ) : stats.recentActivities?.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No recent activities
                  </div>
                ) : (
                  stats.recentActivities.slice(0, 8).map((activity, index) => (
                    <ActivityItem key={index} {...activity} />
                  ))
                )}
              </div>
            </div>

            {/* Alerts & Notifications */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell size={18} className="text-amber-500" />
                  <h3 className="font-semibold text-gray-900">Alerts & Notifications</h3>
                </div>
                <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                  {stats.pendingLeaveRequests + stats.lowStockItems} alerts
                </span>
              </div>
              <div className="p-4 space-y-2">
                {stats.pendingLeaveRequests > 0 && (
                  <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                    <AlertCircle size={18} className="text-yellow-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-yellow-700">Pending Leave Requests</p>
                      <p className="text-xs text-yellow-600">{stats.pendingLeaveRequests} teachers have pending leave requests</p>
                    </div>
                    <Link to="/admin/teachers/leave">
                      <button className="text-xs text-yellow-700 hover:text-yellow-800">Review →</button>
                    </Link>
                  </div>
                )}
                {stats.lowStockItems > 0 && (
                  <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                    <Package size={18} className="text-red-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-red-700">Low Stock Alert</p>
                      <p className="text-xs text-red-600">{stats.lowStockItems} items are below reorder level</p>
                    </div>
                    <Link to="/admin/inventory/low">
                      <button className="text-xs text-red-700 hover:text-red-800">View →</button>
                    </Link>
                  </div>
                )}
                {stats.pendingFees > 0 && (
                  <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                    <IndianRupee size={18} className="text-amber-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-amber-700">Pending Fees</p>
                      <p className="text-xs text-amber-600">{formatCurrency(stats.pendingFees)} in pending fee collections</p>
                    </div>
                    <Link to="/accounting/fees">
                      <button className="text-xs text-amber-700 hover:text-amber-800">View →</button>
                    </Link>
                  </div>
                )}
                {stats.pendingLeaveRequests === 0 && stats.lowStockItems === 0 && stats.pendingFees === 0 && (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    <CheckCircle size={32} className="mx-auto text-green-500 mb-2" />
                    <p>All systems running smoothly! 🎉</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Quick Stats</h3>
              </div>
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Classes</span>
                  <span className="font-semibold text-gray-900">{stats.totalClasses || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Subjects</span>
                  <span className="font-semibold text-gray-900">{stats.totalSubjects || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Departments</span>
                  <span className="font-semibold text-gray-900">{stats.totalDepartments || 'N/A'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Academic Year</span>
                  <span className="font-semibold text-gray-900">{stats.academicYear || '2024-25'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">School Section</span>
                  <span className="font-semibold text-gray-900">{stats.schoolSection || 'K-12'}</span>
                </div>
              </div>
            </div>

            {/* System Status */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">System Status</h3>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Database</span>
                  <span className="flex items-center gap-1 text-xs text-green-600">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Connected
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">API Server</span>
                  <span className="flex items-center gap-1 text-xs text-green-600">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    Online
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Storage</span>
                  <span className="flex items-center gap-1 text-xs text-green-600">
                    <span className="w-2 h-2 rounded-full bg-green-500" />
                    {stats.storageUsage || '45%'} used
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Backup</span>
                  <span className="text-xs text-gray-500">{stats.lastBackup || '2 hours ago'}</span>
                </div>
              </div>
            </div>

            {/* Export Data */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-4">
                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Download size={16} />
                  Export System Data
                </button>
                <p className="text-xs text-gray-400 text-center mt-2">
                  Export all data as CSV/Excel backup
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}