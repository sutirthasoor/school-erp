import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import AppLayout from '../../components/layout/AppLayout';
import { 
  Users, 
  GraduationCap, 
  BookUser, 
  IndianRupee,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { formatCurrency, getGreeting } from '../../utils/helpers';

export default function MainDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalParents: 0,
    totalRevenue: 0,
    pendingFees: 0,
    monthlyGrowth: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setStats({
        totalStudents: 1250,
        totalTeachers: 45,
        totalParents: 980,
        totalRevenue: 450000,
        pendingFees: 125000,
        monthlyGrowth: 12.5,
      });
      setLoading(false);
    }, 1000);
  }, []);

  const StatCard = ({ label, value, icon: Icon, color, subtitle, trend, trendUp }) => (
    <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
              {trendUp ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
              <span>{trend}% from last month</span>
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </div>
  );

  const QuickAction = ({ icon: Icon, label, color, onClick }) => (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-primary/5 transition-all group"
    >
      <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
        <Icon size={18} className="text-white" />
      </div>
      <span className="text-sm font-medium text-gray-700">{label}</span>
    </button>
  );

  const greeting = getGreeting();
  const userName = user?.email?.split('@')[0] || 'User';

  return (
    <AppLayout title="Dashboard">
      <div className="p-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {greeting}, {userName}! 👋
          </h2>
          <p className="text-gray-500">Here's what's happening with your school today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard 
            label="Total Students" 
            value={loading ? '...' : stats.totalStudents} 
            icon={GraduationCap} 
            color="bg-blue-500"
            trend="8.2"
            trendUp={true}
          />
          <StatCard 
            label="Total Teachers" 
            value={loading ? '...' : stats.totalTeachers} 
            icon={Users} 
            color="bg-emerald-500"
            trend="3.5"
            trendUp={true}
          />
          <StatCard 
            label="Total Parents" 
            value={loading ? '...' : stats.totalParents} 
            icon={BookUser} 
            color="bg-purple-500"
            trend="5.1"
            trendUp={true}
          />
          <StatCard 
            label="Total Revenue" 
            value={loading ? '...' : formatCurrency(stats.totalRevenue)} 
            icon={IndianRupee} 
            color="bg-amber-500"
            subtitle={`${stats.pendingFees ? formatCurrency(stats.pendingFees) : '₹0'} pending`}
            trend="12.5"
            trendUp={true}
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <QuickAction 
              icon={GraduationCap} 
              label="Add Student" 
              color="bg-blue-500"
              onClick={() => window.location.href = '/student/add'}
            />
            <QuickAction 
              icon={Users} 
              label="Add Teacher" 
              color="bg-emerald-500"
              onClick={() => window.location.href = '/teacher/add'}
            />
            <QuickAction 
              icon={BookUser} 
              label="Add Parent" 
              color="bg-purple-500"
              onClick={() => window.location.href = '/parent/add'}
            />
            <QuickAction 
              icon={Calendar} 
              label="Create Exam" 
              color="bg-red-500"
              onClick={() => window.location.href = '/admin/exams'}
            />
            <QuickAction 
              icon={IndianRupee} 
              label="Collect Fee" 
              color="bg-amber-500"
              onClick={() => window.location.href = '/accounting/fees'}
            />
            <QuickAction 
              icon={CheckCircle} 
              label="View Reports" 
              color="bg-indigo-500"
              onClick={() => window.location.href = '/admin/reports'}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}