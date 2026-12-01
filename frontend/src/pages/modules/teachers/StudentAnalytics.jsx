import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  TrendingUp, TrendingDown, User, 
  Search, Filter, BarChart3,
  AlertCircle, Award, BookOpen
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function StudentAnalytics() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/teachers/students');
      setStudents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (studentId) => {
    try {
      const response = await api.get(`/teachers/students/${studentId}/analytics`);
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    fetchAnalytics(student.id);
  };

  const getRiskColor = (risk) => {
    switch(risk) {
      case 'low': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'high': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredStudents = students.filter(student =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.roll_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout title="Student Analytics">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Student Performance Analytics</h2>
          <p className="text-gray-500">Track individual student progress and trends</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Student List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                  />
                </div>
              </div>
              <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="px-4 py-3 animate-pulse">
                      <div className="h-12 bg-gray-100 rounded" />
                    </div>
                  ))
                ) : filteredStudents.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    <User size={32} className="mx-auto text-gray-300 mb-2" />
                    <p>No students found</p>
                  </div>
                ) : (
                  filteredStudents.map((student) => (
                    <div
                      key={student.id}
                      onClick={() => handleStudentSelect(student)}
                      className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedStudent?.id === student.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600">
                            {student.name?.charAt(0) || 'S'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{student.name}</p>
                          <p className="text-xs text-gray-500">Class {student.class} • Roll {student.roll_no}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRiskColor(student.risk)}`}>
                          {student.risk || 'Low'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Analytics Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              {!selectedStudent ? (
                <div className="p-12 text-center text-gray-500">
                  <BarChart3 size={48} className="mx-auto text-gray-300 mb-3" />
                  <p>Select a student to view analytics</p>
                  <p className="text-sm">Click on any student from the list</p>
                </div>
              ) : loading ? (
                <div className="p-8 space-y-4">
                  <div className="h-32 bg-gray-100 rounded-lg animate-pulse" />
                  <div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
                </div>
              ) : analytics ? (
                <div className="p-6">
                  {/* Student Header */}
                  <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                      <span className="text-2xl font-bold text-blue-600">
                        {selectedStudent.name?.charAt(0) || 'S'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{selectedStudent.name}</h3>
                      <p className="text-sm text-gray-500">
                        Class {selectedStudent.class} • Roll No: {selectedStudent.roll_no}
                      </p>
                      <div className="flex gap-2 mt-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRiskColor(analytics.risk)}`}>
                          Risk: {analytics.risk || 'Low'}
                        </span>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {analytics.attendance || 0}% Attendance
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Performance Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-green-50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-green-600">{analytics.average_grade || 'B'}</p>
                      <p className="text-xs text-green-700">Average Grade</p>
                    </div>
                    <div className="bg-blue-50 rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-blue-600">{analytics.rank || 'N/A'}</p>
                      <p className="text-xs text-blue-700">Class Rank</p>
                    </div>
                    <div className={`rounded-lg p-3 text-center ${
                      analytics.trend === 'improving' ? 'bg-green-50' : 'bg-red-50'
                    }`}>
                      <div className="flex items-center justify-center gap-2">
                        {analytics.trend === 'improving' ? (
                          <TrendingUp size={24} className="text-green-600" />
                        ) : (
                          <TrendingDown size={24} className="text-red-600" />
                        )}
                        <p className={`text-2xl font-bold ${
                          analytics.trend === 'improving' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {analytics.trend === 'improving' ? '+' : '-'}{analytics.trend_percentage || 0}%
                        </p>
                      </div>
                      <p className="text-xs text-gray-600">Trend</p>
                    </div>
                  </div>

                  {/* Subject Performance */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Subject-wise Performance</h4>
                    <div className="space-y-3">
                      {analytics.subjects?.map((subject, index) => (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-gray-700">{subject.name}</span>
                            <span className="text-sm font-medium text-gray-900">{subject.grade}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                subject.percentage >= 80 ? 'bg-green-500' :
                                subject.percentage >= 60 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${subject.percentage}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                            <span>{subject.percentage}%</span>
                            <span>{subject.marks}/{subject.total}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Alerts */}
                  {analytics.alerts?.length > 0 && (
                    <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="flex items-start gap-3">
                        <AlertCircle size={20} className="text-amber-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-amber-700">Attention Needed</p>
                          <ul className="mt-1 space-y-1">
                            {analytics.alerts.map((alert, index) => (
                              <li key={index} className="text-sm text-amber-600">• {alert}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}