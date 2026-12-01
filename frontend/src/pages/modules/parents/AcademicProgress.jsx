import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  BarChart3, TrendingUp, TrendingDown,
  Award, BookOpen, ChevronLeft,
  Download, Eye
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';

export default function AcademicProgress() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [childId]);

  const fetchData = async () => {
    try {
      const response = await api.get(`/parents/children/${childId}/progress`);
      setChild(response.data.child);
      setProgress(response.data.progress);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const SubjectBar = ({ subject }) => {
    const getColor = (score) => {
      if (score >= 80) return 'bg-green-500';
      if (score >= 60) return 'bg-yellow-500';
      if (score >= 40) return 'bg-orange-500';
      return 'bg-red-500';
    };

    return (
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm font-medium text-gray-700">{subject.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900">{subject.marks}/{subject.total}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              subject.grade === 'A' ? 'bg-green-100 text-green-700' :
              subject.grade === 'B' ? 'bg-blue-100 text-blue-700' :
              subject.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {subject.grade}
            </span>
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full ${getColor(subject.percentage)}`}
            style={{ width: `${Math.min(subject.percentage, 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-0.5">
          <span>{subject.percentage}%</span>
          <span>{subject.strength || 'Average'}</span>
        </div>
      </div>
    );
  };

  return (
    <AppLayout title="Academic Progress">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to="/parent/children" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ChevronLeft size={16} />
          Back to Children
        </Link>

        {loading ? (
          <div className="space-y-6">
            <div className="h-32 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        ) : child ? (
          <>
            {/* Child Header */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-2xl font-bold text-blue-600">
                    {child.name?.charAt(0) || 'S'}
                  </span>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold text-gray-900">{child.name}</h2>
                  <p className="text-gray-500">Class {child.class} • Roll No: {child.roll_no}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      Overall: {progress?.overall_grade || 'N/A'}
                    </span>
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                      Rank: {progress?.rank || 'N/A'}
                    </span>
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                      Percentile: {progress?.percentile || 'N/A'}%
                    </span>
                  </div>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Download size={16} />
                  Download Report
                </button>
              </div>
            </div>

            {/* Progress Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Average Score</p>
                <p className="text-2xl font-bold text-blue-600">{progress?.average_score || 0}%</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Attendance</p>
                <p className="text-2xl font-bold text-green-600">{progress?.attendance || 0}%</p>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                <p className="text-sm text-gray-500">Trend</p>
                <div className="flex items-center gap-2">
                  {progress?.trend === 'improving' ? (
                    <TrendingUp size={24} className="text-green-500" />
                  ) : (
                    <TrendingDown size={24} className="text-red-500" />
                  )}
                  <span className={`text-2xl font-bold ${
                    progress?.trend === 'improving' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {progress?.trend === 'improving' ? '+' : '-'}{progress?.trend_percentage || 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* Subject Performance */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen size={20} className="text-blue-500" />
                <h3 className="text-lg font-semibold text-gray-900">Subject-wise Performance</h3>
              </div>
              <div className="space-y-4">
                {progress?.subjects?.map((subject, index) => (
                  <SubjectBar key={index} subject={subject} />
                ))}
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100">
                <div>
                  <h4 className="text-sm font-medium text-green-700 mb-2">Strengths 💪</h4>
                  <ul className="space-y-1">
                    {progress?.strengths?.map((item, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                        {item}
                      </li>
                    )) || <li className="text-sm text-gray-400">No data available</li>}
                  </ul>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-red-700 mb-2">Areas for Improvement 📈</h4>
                  <ul className="space-y-1">
                    {progress?.weaknesses?.map((item, index) => (
                      <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                        {item}
                      </li>
                    )) || <li className="text-sm text-gray-400">No data available</li>}
                  </ul>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Award size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Child not found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}