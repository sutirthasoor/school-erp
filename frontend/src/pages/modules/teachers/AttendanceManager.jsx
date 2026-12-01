import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  Calendar, CheckCircle, XCircle, 
  AlertCircle, Users, Clock, Save,
  Check, X, Search
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function AttendanceManager() {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      const response = await api.get('/teachers/sections');
      setSections(response.data.data || []);
    } catch (error) {
      console.error('Error fetching sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    if (!selectedSection) return;
    try {
      const response = await api.get(`/teachers/sections/${selectedSection}/students`);
      const studentList = response.data.data || [];
      setStudents(studentList);
      
      // Initialize attendance
      const initialAttendance = {};
      studentList.forEach(student => {
        initialAttendance[student.id] = 'present';
      });
      setAttendance(initialAttendance);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  useEffect(() => {
    if (selectedSection) {
      fetchStudents();
    }
  }, [selectedSection]);

  const handleMarkAll = (status) => {
    const newAttendance = {};
    students.forEach(student => {
      newAttendance[student.id] = status;
    });
    setAttendance(newAttendance);
  };

  const handleToggleStudent = (studentId) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present'
    }));
  };

  const handleSaveAttendance = async () => {
    if (!selectedSection) {
      alert('Please select a section');
      return;
    }
    
    setSaving(true);
    try {
      const payload = {
        date: selectedDate,
        section_id: selectedSection,
        attendance: Object.entries(attendance).map(([studentId, status]) => ({
          student_id: studentId,
          status: status
        }))
      };
      await api.post('/teachers/attendance', payload);
      alert('Attendance saved successfully!');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const getStatusCount = (status) => {
    return Object.values(attendance).filter(s => s === status).length;
  };

  const filteredStudents = students.filter(student =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.roll_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout title="Attendance Manager">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Attendance Manager</h2>
            <p className="text-gray-500">Mark and manage student attendance</p>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
            />
            <button
              onClick={handleSaveAttendance}
              disabled={saving || !selectedSection}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none min-w-[200px]"
          >
            <option value="">Select Section</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.subject} - Class {section.class}
              </option>
            ))}
          </select>
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        {selectedSection && students.length > 0 && (
          <div className="flex flex-wrap gap-3 mb-6">
            <button
              onClick={() => handleMarkAll('present')}
              className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
            >
              <Check size={16} />
              Mark All Present
            </button>
            <button
              onClick={() => handleMarkAll('absent')}
              className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
            >
              <X size={16} />
              Mark All Absent
            </button>
            <button
              onClick={() => handleMarkAll('late')}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 transition-colors"
            >
              <Clock size={16} />
              Mark All Late
            </button>
          </div>
        )}

        {/* Summary */}
        {selectedSection && students.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-600">{getStatusCount('present')}</p>
              <p className="text-sm text-green-700">Present</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-red-600">{getStatusCount('absent')}</p>
              <p className="text-sm text-red-700">Absent</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-600">{getStatusCount('late')}</p>
              <p className="text-sm text-yellow-700">Late</p>
            </div>
          </div>
        )}

        {/* Student List */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {!selectedSection ? (
            <div className="p-12 text-center text-gray-500">
              <Users size={48} className="mx-auto text-gray-300 mb-3" />
              <p>Select a section to start marking attendance</p>
            </div>
          ) : loading ? (
            <div className="p-8 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <Users size={48} className="mx-auto text-gray-300 mb-3" />
              <p>No students in this section</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredStudents.map((student) => (
                <div key={student.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <span className="text-xs font-medium text-gray-600">
                          {student.name?.charAt(0) || 'S'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{student.name}</p>
                        <p className="text-xs text-gray-500">Roll: {student.roll_no}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleStudent(student.id)}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                          attendance[student.id] === 'present'
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : attendance[student.id] === 'late'
                            ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                      >
                        {attendance[student.id] === 'present' ? 'Present' :
                         attendance[student.id] === 'late' ? 'Late' : 'Absent'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}