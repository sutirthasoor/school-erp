import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { Calendar as CalendarIcon, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function AttendanceTracker() {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({ present: 0, absent: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchAttendance();
  }, [currentMonth]);

  const fetchAttendance = async () => {
    try {
      const month = currentMonth.getMonth() + 1;
      const year = currentMonth.getFullYear();
      const response = await api.get(`/students/attendance?month=${month}&year=${year}`);
      setAttendance(response.data.data);
      setSummary(response.data.summary);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { daysInMonth, firstDay };
  };

  const { daysInMonth, firstDay } = getDaysInMonth(currentMonth);

  const getAttendanceStatus = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    const record = attendance.find(a => a.date === dateStr);
    if (!record) return null;
    return record.status;
  };

  const getDayColor = (status) => {
    if (status === 'present') return 'bg-green-100 text-green-700 hover:bg-green-200';
    if (status === 'absent') return 'bg-red-100 text-red-700 hover:bg-red-200';
    if (status === 'late') return 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200';
    return 'bg-gray-50 text-gray-400 hover:bg-gray-100';
  };

  const getDayIcon = (status) => {
    if (status === 'present') return <CheckCircle size={16} />;
    if (status === 'absent') return <XCircle size={16} />;
    if (status === 'late') return <AlertCircle size={16} />;
    return null;
  };

  const getStatusCount = (status) => {
    return attendance.filter(a => a.status === status).length;
  };

  const changeMonth = (delta) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentMonth(newDate);
  };

  return (
    <AppLayout title="Attendance Tracker">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Attendance Tracker</h2>
            <p className="text-gray-500">Track your attendance record</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => changeMonth(-1)}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              ←
            </button>
            <span className="font-medium text-gray-900">
              {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </span>
            <button
              onClick={() => changeMonth(1)}
              className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              →
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Attendance</p>
            <p className="text-2xl font-bold text-blue-600">
              {loading ? '...' : summary.percentage || 0}%
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Present</p>
            <p className="text-2xl font-bold text-green-600">
              {loading ? '...' : getStatusCount('present')}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Absent</p>
            <p className="text-2xl font-bold text-red-600">
              {loading ? '...' : getStatusCount('absent')}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Late</p>
            <p className="text-2xl font-bold text-yellow-600">
              {loading ? '...' : getStatusCount('late')}
            </p>
          </div>
        </div>

        {/* Calendar */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4">
            <div className="grid grid-cols-7 gap-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                  {day}
                </div>
              ))}
              
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="aspect-square" />
              ))}
              
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const status = getAttendanceStatus(day);
                const isToday = new Date().getDate() === day && 
                               new Date().getMonth() === currentMonth.getMonth() &&
                               new Date().getFullYear() === currentMonth.getFullYear();
                
                return (
                  <div
                    key={day}
                    className={`aspect-square flex items-center justify-center rounded-lg transition-colors relative ${
                      getDayColor(status)
                    } ${isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                  >
                    <span className="text-sm font-medium">{day}</span>
                    {status && (
                      <div className="absolute bottom-1">
                        {getDayIcon(status)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span className="text-xs text-gray-600">Present</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-xs text-gray-600">Absent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <span className="text-xs text-gray-600">Late</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-200" />
              <span className="text-xs text-gray-600">No Class</span>
            </div>
            {new Date().getMonth() === currentMonth.getMonth() && (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full border-2 border-blue-500" />
                <span className="text-xs text-gray-600">Today</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}