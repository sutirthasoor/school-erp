import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, ChevronLeft, CheckCircle,
  XCircle, AlertCircle, Bell,
  Download, FileText
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function AttendanceReport() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState({ present: 0, absent: 0, late: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchAttendance();
  }, [childId, currentMonth]);

  const fetchAttendance = async () => {
    try {
      const month = currentMonth.getMonth() + 1;
      const year = currentMonth.getFullYear();
      const response = await api.get(`/parents/children/${childId}/attendance?month=${month}&year=${year}`);
      setChild(response.data.child);
      setAttendance(response.data.attendance);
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
    if (status === 'present') return <CheckCircle size={14} />;
    if (status === 'absent') return <XCircle size={14} />;
    if (status === 'late') return <AlertCircle size={14} />;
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

  const handleNotifySchool = async () => {
    try {
      await api.post(`/parents/children/${childId}/attendance/notify`, {
        date: new Date().toISOString().split('T')[0]
      });
      alert('School has been notified of planned absence.');
    } catch (error) {
      console.error('Error notifying school:', error);
      alert('Failed to notify school');
    }
  };

  return (
    <AppLayout title="Attendance Report">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to="/parent/children" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ChevronLeft size={16} />
          Back to Children
        </Link>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        ) : child ? (
          <>
            {/* Header */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-lg font-bold text-blue-600">
                      {child.name?.charAt(0) || 'S'}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{child.name}'s Attendance</h2>
                    <p className="text-sm text-gray-500">Class {child.class} • Roll: {child.roll_no}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleNotifySchool}
                    className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                  >
                    <Bell size={16} />
                    Notify Planned Absence
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <Download size={16} />
                    Download Report
                  </button>
                </div>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Attendance</p>
                <p className="text-2xl font-bold text-blue-600">{summary.percentage || 0}%</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Present</p>
                <p className="text-2xl font-bold text-green-600">{getStatusCount('present')}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Absent</p>
                <p className="text-2xl font-bold text-red-600">{getStatusCount('absent')}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Late</p>
                <p className="text-2xl font-bold text-yellow-600">{getStatusCount('late')}</p>
              </div>
            </div>

            {/* Calendar */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    ←
                  </button>
                  <span className="font-semibold text-gray-900">
                    {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </span>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    →
                  </button>
                </div>
                <Link to={`/parent/attendance/${childId}/report`}>
                  <button className="text-sm text-blue-600 hover:text-blue-700">View Report →</button>
                </Link>
              </div>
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
                        className={`aspect-square flex flex-col items-center justify-center rounded-lg transition-colors ${
                          getDayColor(status)
                        } ${isToday ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                      >
                        <span className="text-sm font-medium">{day}</span>
                        {status && (
                          <div className="mt-0.5">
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
                  <span className="text-xs text-gray-600">No Class / Holiday</span>
                </div>
                {new Date().getMonth() === currentMonth.getMonth() && (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border-2 border-blue-500" />
                    <span className="text-xs text-gray-600">Today</span>
                  </div>
                )}
              </div>
            </div>

            {/* Summary Stats */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <div className="flex items-start gap-3">
                <FileText size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-blue-700">Attendance Summary</p>
                  <p className="text-xs text-blue-600 mt-1">
                    Total school days: {attendance.length} | 
                    Present: {getStatusCount('present')} | 
                    Absent: {getStatusCount('absent')} | 
                    Late: {getStatusCount('late')}
                  </p>
                  <p className="text-xs text-blue-600 mt-0.5">
                    Attendance Rate: {summary.percentage || 0}% 
                    {summary.percentage >= 75 ? ' ✅ Good standing' : ' ⚠️ Needs improvement'}
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Child not found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}