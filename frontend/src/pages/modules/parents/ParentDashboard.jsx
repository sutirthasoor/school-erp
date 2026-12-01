import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  Users, GraduationCap, Calendar, Bell,
  AlertCircle, CheckCircle, TrendingUp,
  IndianRupee, Clock, MessageSquare,
  FileText, Bus, ChevronRight
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';
import { Link } from 'react-router-dom';

export default function ParentDashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState({
    children: [],
    announcements: [],
    upcomingEvents: [],
    pendingPayments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/parents/dashboard');
      setDashboard(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const ChildCard = ({ child }) => {
    const getRiskColor = (risk) => {
      switch(risk) {
        case 'low': return 'bg-green-100 text-green-700 border-green-200';
        case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
        case 'high': return 'bg-red-100 text-red-700 border-red-200';
        default: return 'bg-gray-100 text-gray-700 border-gray-200';
      }
    };

    const getRiskBadge = (risk) => {
      switch(risk) {
        case 'low': return '🟢 Low Risk';
        case 'medium': return '🟡 Medium Risk';
        case 'high': return '🔴 High Risk';
        default: return '⚪ No Data';
      }
    };

    return (
      <Link to={`/parent/children/${child.id}`}>
        <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-all cursor-pointer">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-bold text-blue-600">
                {child.name?.charAt(0) || 'S'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">{child.name}</h3>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getRiskColor(child.risk)}`}>
                  {getRiskBadge(child.risk)}
                </span>
              </div>
              <p className="text-sm text-gray-500">Class {child.class} • Roll: {child.roll_no}</p>
              <div className="flex flex-wrap gap-3 mt-2 text-xs">
                <span className="flex items-center gap-1 text-gray-600">
                  <CheckCircle size={12} className="text-green-500" />
                  Attendance: {child.attendance || 0}%
                </span>
                <span className="flex items-center gap-1 text-gray-600">
                  <GraduationCap size={12} className="text-blue-500" />
                  Grade: {child.grade || 'N/A'}
                </span>
                <span className="flex items-center gap-1 text-gray-600">
                  <IndianRupee size={12} className="text-amber-500" />
                  Fees: {child.fee_status || 'Paid'}
                </span>
              </div>
            </div>
            <ChevronRight size={16} className="text-gray-300 flex-shrink-0" />
          </div>
        </div>
      </Link>
    );
  };

  const AnnouncementItem = ({ title, message, date, type }) => (
    <div className="flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className={`w-2 h-2 rounded-full mt-2 ${
        type === 'school' ? 'bg-blue-500' : 'bg-purple-500'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-xs text-gray-500 truncate">{message}</p>
        <p className="text-xs text-gray-400 mt-0.5">{formatDate(date)}</p>
      </div>
    </div>
  );

  return (
    <AppLayout title="Parent Dashboard">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome, {user?.name || 'Parent'}! 👋
          </h2>
          <p className="text-gray-500">Monitor your children's academic progress and school activities.</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Children</p>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? '...' : dashboard.children?.length || 0}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Pending Payments</p>
            <p className="text-2xl font-bold text-amber-600">
              {loading ? '...' : formatCurrency(dashboard.pendingPayments || 0)}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">Upcoming Events</p>
            <p className="text-2xl font-bold text-purple-600">
              {loading ? '...' : dashboard.upcomingEvents?.length || 0}
            </p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-xs text-gray-500">New Announcements</p>
            <p className="text-2xl font-bold text-blue-600">
              {loading ? '...' : dashboard.announcements?.length || 0}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Link to="/parent/children">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer text-center">
              <Users size={24} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">My Children</p>
            </div>
          </Link>
          <Link to="/parent/fees">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-amber-200 transition-all cursor-pointer text-center">
              <IndianRupee size={24} className="text-amber-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Pay Fees</p>
            </div>
          </Link>
          <Link to="/parent/results">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all cursor-pointer text-center">
              <GraduationCap size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Results</p>
            </div>
          </Link>
          <Link to="/parent/attendance">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-purple-200 transition-all cursor-pointer text-center">
              <Calendar size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Attendance</p>
            </div>
          </Link>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Children Overview */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                <h3 className="font-semibold text-gray-900">My Children</h3>
              </div>
              <Link to="/parent/children">
                <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
              </Link>
            </div>
            <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
              {loading ? (
                Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="h-24 bg-gray-100 rounded-lg animate-pulse" />
                ))
              ) : dashboard.children?.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <Users size={32} className="mx-auto text-gray-300 mb-2" />
                  <p>No children added yet</p>
                </div>
              ) : (
                dashboard.children.map((child) => (
                  <ChildCard key={child.id} child={child} />
                ))
              )}
            </div>
          </div>

          {/* Announcements & Events */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell size={18} className="text-amber-500" />
                <h3 className="font-semibold text-gray-900">Announcements</h3>
              </div>
              <Link to="/parent/announcements">
                <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
              </Link>
            </div>
            <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                ))
              ) : dashboard.announcements?.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <Bell size={32} className="mx-auto text-gray-300 mb-2" />
                  <p>No announcements</p>
                </div>
              ) : (
                dashboard.announcements.slice(0, 5).map((announcement, index) => (
                  <AnnouncementItem key={index} {...announcement} />
                ))
              )}
            </div>

            {/* Upcoming Events */}
            <div className="border-t border-gray-100 px-6 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar size={16} className="text-purple-500" />
                  <span className="text-sm font-medium text-gray-700">Upcoming Events</span>
                </div>
                <Link to="/parent/calendar">
                  <button className="text-xs text-blue-600 hover:text-blue-700">View Calendar</button>
                </Link>
              </div>
              <div className="mt-2 space-y-1">
                {loading ? (
                  <div className="h-8 bg-gray-100 rounded animate-pulse" />
                ) : dashboard.upcomingEvents?.length === 0 ? (
                  <p className="text-xs text-gray-400">No upcoming events</p>
                ) : (
                  dashboard.upcomingEvents.slice(0, 3).map((event, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                      <span className="text-gray-600">{event.title}</span>
                      <span className="text-gray-400">• {formatDate(event.date)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Link to="/parent/messages">
            <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm hover:shadow-md transition-all text-center">
              <MessageSquare size={20} className="text-blue-500 mx-auto mb-1" />
              <p className="text-xs font-medium text-gray-700">Messages</p>
            </div>
          </Link>
          <Link to="/parent/transport">
            <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm hover:shadow-md transition-all text-center">
              <Bus size={20} className="text-green-500 mx-auto mb-1" />
              <p className="text-xs font-medium text-gray-700">Transport</p>
            </div>
          </Link>
          <Link to="/parent/permissions">
            <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm hover:shadow-md transition-all text-center">
              <FileText size={20} className="text-amber-500 mx-auto mb-1" />
              <p className="text-xs font-medium text-gray-700">Permissions</p>
            </div>
          </Link>
          <Link to="/parent/homework">
            <div className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm hover:shadow-md transition-all text-center">
              <Clock size={20} className="text-purple-500 mx-auto mb-1" />
              <p className="text-xs font-medium text-gray-700">Homework</p>
            </div>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}