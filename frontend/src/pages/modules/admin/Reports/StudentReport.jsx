import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { Search, Download, Printer, Eye, User, Calendar, BookOpen, Award, TrendingUp, TrendingDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function StudentReport() {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/reports/students');
      setStudents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async (studentId) => {
    try {
      const response = await api.get(`/admin/reports/student/${studentId}`);
      setReport(response.data.data);
    } catch (error) {
      console.error('Error fetching report:', error);
    }
  };

  const handleStudentSelect = (student) => {
    setSelectedStudent(student);
    fetchReport(student.id);
  };

  const filteredStudents = students.filter(student =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.roll_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.student_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getGradeColor = (grade) => {
    switch(grade) {
      case 'A+': case 'A': return 'bg-green-100 text-green-700';
      case 'B+': case 'B': return 'bg-blue-100 text-blue-700';
      case 'C+': case 'C': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-red-100 text-red-700';
    }
  };

  return (
    <AppLayout title="Student Report">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Student Report</h2>
            <p className="text-gray-500">Generate detailed performance reports for individual students</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Printer size={16} />
              Print
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Download size={16} />
              Export PDF
            </button>
          </div>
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
                        <Eye size={14} className="text-gray-400" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Report Content */}
          <div className="lg:col-span-2">
            {!selectedStudent ? (
              <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-500">
                <User size={48} className="mx-auto text-gray-300 mb-3" />
                <p>Select a student to view their report</p>
                <p className="text-sm">Click on any student from the list</p>
              </div>
            ) : report ? (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Student Header */}
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">
                        {selectedStudent.name?.charAt(0) || 'S'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{selectedStudent.name}</h3>
                      <p className="text-blue-100">Class {selectedStudent.class} • Roll: {selectedStudent.roll_no}</p>
                      <p className="text-blue-200 text-sm">{selectedStudent.student_id}</p>
                    </div>
                  </div>
                </div>

                {/* Report Cards */}
                <div className="p-6 space-y-6">
                  {/* Performance Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Overall Grade</p>
                      <p className={`text-2xl font-bold ${getGradeColor(report.overall_grade)}`}>
                        {report.overall_grade || 'N/A'}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Percentage</p>
                      <p className="text-2xl font-bold text-blue-600">{report.percentage || 0}%</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Class Rank</p>
                      <p className="text-2xl font-bold text-purple-600">{report.rank || 'N/A'}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3 text-center">
                      <p className="text-xs text-gray-500">Attendance</p>
                      <p className="text-2xl font-bold text-green-600">{report.attendance || 0}%</p>
                    </div>
                  </div>

                  {/* Subject-wise Performance */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Subject-wise Performance</h4>
                    <div className="space-y-3">
                      {report.subjects?.map((subject, index) => (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm text-gray-700">{subject.name}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-900">{subject.marks}/{subject.total}</span>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getGradeColor(subject.grade)}`}>
                                {subject.grade}
                              </span>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                subject.percentage >= 80 ? 'bg-green-500' :
                                subject.percentage >= 60 ? 'bg-yellow-500' :
                                'bg-red-500'
                              }`}
                              style={{ width: `${Math.min(subject.percentage, 100)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Teacher Comments */}
                  {report.comments && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-2">Teacher's Comments</h4>
                      <p className="text-sm text-gray-600">{report.comments}</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p>No report data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}