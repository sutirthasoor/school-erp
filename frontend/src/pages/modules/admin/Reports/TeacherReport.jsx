import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { Search, Download, Printer, Users, BookOpen, Award, Star, Calendar, Clock } from 'lucide-react';
import { formatDate } from '../../../../utils/helpers';

export default function TeacherReport() {
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      const response = await api.get('/admin/reports/teachers');
      setTeachers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async (teacherId) => {
    try {
      const response = await api.get(`/admin/reports/teacher/${teacherId}`);
      setReport(response.data.data);
    } catch (error) {
      console.error('Error fetching teacher report:', error);
    }
  };

  const handleTeacherSelect = (teacher) => {
    setSelectedTeacher(teacher);
    fetchReport(teacher.id);
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.teacher_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StatCard = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <AppLayout title="Teacher Report">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Teacher Report</h2>
            <p className="text-gray-500">Evaluate teacher performance and class statistics</p>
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
          {/* Teacher List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search teachers..."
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
                ) : filteredTeachers.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    <Users size={32} className="mx-auto text-gray-300 mb-2" />
                    <p>No teachers found</p>
                  </div>
                ) : (
                  filteredTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      onClick={() => handleTeacherSelect(teacher)}
                      className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedTeacher?.id === teacher.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <span className="text-xs font-medium text-gray-600">
                            {teacher.name?.charAt(0) || 'T'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{teacher.name}</p>
                          <p className="text-xs text-gray-500">{teacher.subject} • {teacher.designation}</p>
                        </div>
                        <Star size={14} className="text-gray-400" />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Report Content */}
          <div className="lg:col-span-2">
            {!selectedTeacher ? (
              <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-500">
                <Users size={48} className="mx-auto text-gray-300 mb-3" />
                <p>Select a teacher to view their report</p>
                <p className="text-sm">Click on any teacher from the list</p>
              </div>
            ) : report ? (
              <div className="space-y-6">
                {/* Teacher Profile Header */}
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">
                        {selectedTeacher.name?.charAt(0) || 'T'}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{selectedTeacher.name}</h3>
                      <p className="text-purple-100">{selectedTeacher.designation}</p>
                      <p className="text-purple-200 text-sm">{selectedTeacher.subject} • {selectedTeacher.teacher_id}</p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard 
                    label="Total Students" 
                    value={report.total_students || 0} 
                    icon={Users} 
                    color="bg-blue-500"
                  />
                  <StatCard 
                    label="Classes" 
                    value={report.total_classes || 0} 
                    icon={BookOpen} 
                    color="bg-green-500"
                  />
                  <StatCard 
                    label="Experience" 
                    value={`${report.experience || 0} yrs`} 
                    icon={Calendar} 
                    color="bg-amber-500"
                  />
                  <StatCard 
                    label="Avg Class Score" 
                    value={`${report.avg_class_score || 0}%`} 
                    icon={Award} 
                    color="bg-purple-500"
                  />
                </div>

                {/* Class Performance */}
                {report.classes?.length > 0 && (
                  <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                      <h3 className="font-semibold text-gray-900">Class Performance</h3>
                    </div>
                    <div className="divide-y divide-gray-100">
                      {report.classes.map((cls, index) => (
                        <div key={index} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                          <div>
                            <p className="font-medium text-gray-900">Class {cls.class}</p>
                            <p className="text-sm text-gray-500">{cls.students} students • {cls.subject}</p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm font-medium text-gray-900">{cls.average}%</p>
                              <p className="text-xs text-gray-500">Average</p>
                            </div>
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  cls.average >= 80 ? 'bg-green-500' :
                                  cls.average >= 60 ? 'bg-yellow-500' :
                                  'bg-red-500'
                                }`}
                                style={{ width: `${Math.min(cls.average, 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Attendance & Leave */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Calendar size={16} className="text-blue-500" />
                      Attendance
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">This Month</span>
                      <span className="text-lg font-bold text-green-600">{report.attendance || 0}%</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-gray-600">Overall</span>
                      <span className="text-lg font-bold text-blue-600">{report.overall_attendance || 0}%</span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                      <Clock size={16} className="text-amber-500" />
                      Leave Summary
                    </h4>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Used</span>
                      <span className="text-lg font-bold text-amber-600">{report.leaves_used || 0} days</span>
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm text-gray-600">Remaining</span>
                      <span className="text-lg font-bold text-green-600">{report.leaves_remaining || 0} days</span>
                    </div>
                  </div>
                </div>

                {/* Evaluation Comments */}
                {report.comments && (
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="font-semibold text-gray-900 mb-2">Evaluation Comments</h4>
                    <p className="text-sm text-gray-600">{report.comments}</p>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}