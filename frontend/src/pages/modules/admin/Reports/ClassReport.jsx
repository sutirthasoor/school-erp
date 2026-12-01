import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { Search, Download, Printer, Users, BookOpen, Award, TrendingUp, TrendingDown } from 'lucide-react';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function ClassReport() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClass) {
      fetchReport();
    }
  }, [selectedClass]);

  const fetchClasses = async () => {
    try {
      const response = await api.get('/admin/reports/classes');
      setClasses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async () => {
    try {
      const response = await api.get(`/admin/reports/class/${selectedClass}`);
      setReport(response.data.data);
    } catch (error) {
      console.error('Error fetching class report:', error);
    }
  };

  const getGradeColor = (grade) => {
    switch(grade) {
      case 'A+': case 'A': return 'bg-green-100 text-green-700';
      case 'B+': case 'B': return 'bg-blue-100 text-blue-700';
      case 'C+': case 'C': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-red-100 text-red-700';
    }
  };

  const getGradeDistributionColor = (grade) => {
    switch(grade) {
      case 'A+': case 'A': return 'bg-green-500';
      case 'B+': case 'B': return 'bg-blue-500';
      case 'C+': case 'C': return 'bg-yellow-500';
      default: return 'bg-red-500';
    }
  };

  return (
    <AppLayout title="Class Report">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Class Report</h2>
            <p className="text-gray-500">Generate performance reports for entire classes</p>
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

        {/* Class Selector */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 outline-none min-w-[200px]"
          >
            <option value="">Select Class</option>
            {classes.map((cls) => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </select>
        </div>

        {!selectedClass ? (
          <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-500">
            <Users size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Select a class to view the report</p>
          </div>
        ) : report ? (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">{report.total_students}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Average Score</p>
                <p className="text-2xl font-bold text-blue-600">{report.average_score || 0}%</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Pass Rate</p>
                <p className="text-2xl font-bold text-green-600">{report.pass_rate || 0}%</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Top Performer</p>
                <p className="text-lg font-bold text-purple-600 truncate">{report.top_performer || 'N/A'}</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Class Average</p>
                <p className="text-2xl font-bold text-amber-600">{report.class_average || 0}%</p>
              </div>
            </div>

            {/* Grade Distribution */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-4">Grade Distribution</h3>
              <div className="flex items-center gap-4">
                {report.grade_distribution?.map((item, index) => (
                  <div key={index} className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">{item.grade}</span>
                      <span className="text-sm font-medium text-gray-900">{item.count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getGradeDistributionColor(item.grade)}`}
                        style={{ width: `${(item.count / report.total_students) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Student List */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Student Performance</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100">
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Marks</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {report.students?.map((student, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-mono text-gray-600">{student.roll_no}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{student.name}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{student.total_marks}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-blue-600">{student.percentage}%</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getGradeColor(student.grade)}`}>
                            {student.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${
                            student.percentage >= 40 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {student.percentage >= 40 ? '✅ Passed' : '❌ Failed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AppLayout>
  );
}