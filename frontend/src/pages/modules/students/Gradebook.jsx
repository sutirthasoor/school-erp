import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { Award, TrendingUp, TrendingDown, BarChart3, Download } from 'lucide-react';

export default function Gradebook() {
  const [gradebook, setGradebook] = useState({
    subjects: [],
    overall: { gpa: 0, rank: 0, percentile: 0 }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGradebook();
  }, []);

  const fetchGradebook = async () => {
    try {
      const response = await api.get('/students/gradebook');
      setGradebook(response.data.data);
    } catch (error) {
      console.error('Error fetching gradebook:', error);
    } finally {
      setLoading(false);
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

  const getPerformanceTrend = (current, previous) => {
    if (!previous) return null;
    const diff = current - previous;
    if (diff > 0) return { icon: TrendingUp, color: 'text-green-500', label: 'Improved' };
    if (diff < 0) return { icon: TrendingDown, color: 'text-red-500', label: 'Declined' };
    return null;
  };

  return (
    <AppLayout title="Gradebook">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gradebook</h2>
            <p className="text-gray-500">Comprehensive academic report</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download size={18} />
            Download Report
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">GPA/CGPA</p>
            <p className="text-3xl font-bold text-blue-600">
              {loading ? '...' : gradebook.overall?.gpa || 'N/A'}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">Class Rank</p>
            <p className="text-3xl font-bold text-purple-600">
              {loading ? '...' : gradebook.overall?.rank || 'N/A'}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">Percentile</p>
            <p className="text-3xl font-bold text-emerald-600">
              {loading ? '...' : gradebook.overall?.percentile || 'N/A'}%
            </p>
          </div>
        </div>

        {/* Subject-wise Grades */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Subject-wise Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Internal</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Final</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : gradebook.subjects?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      No grades available
                    </td>
                  </tr>
                ) : (
                  gradebook.subjects.map((subject, index) => {
                    const trend = getPerformanceTrend(subject.total, subject.previous_total);
                    return (
                      <tr key={index} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{subject.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{subject.internal}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{subject.final}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">{subject.total}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getGradeColor(subject.grade)}`}>
                            {subject.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {trend ? (
                            <div className="flex items-center gap-1">
                              <trend.icon size={14} className={trend.color} />
                              <span className={`text-xs font-medium ${trend.color}`}>{trend.label}</span>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance Chart Placeholder */}
        <div className="mt-6 bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 size={20} className="text-blue-500" />
            <h3 className="font-semibold text-gray-900">Performance Trend</h3>
          </div>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 border border-dashed border-gray-200">
            <div className="text-center">
              <BarChart3 size={40} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm">Performance chart will appear here</p>
              <p className="text-xs">Showing subject-wise performance over time</p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}