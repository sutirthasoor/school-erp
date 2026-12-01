import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, Award, Download,
  Printer, FileText, CheckCircle,
  AlertCircle, TrendingUp
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';

export default function ExamResults() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [results, setResults] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults();
  }, [childId]);

  const fetchResults = async () => {
    try {
      const response = await api.get(`/parents/children/${childId}/results`);
      setChild(response.data.child);
      setResults(response.data.results || []);
      if (response.data.results?.length > 0) {
        setSelectedExam(response.data.results[0]);
      }
    } catch (error) {
      console.error('Error fetching results:', error);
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

  const getPerformanceColor = (score) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <AppLayout title="Exam Results">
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
                    <h2 className="text-xl font-bold text-gray-900">{child.name}'s Results</h2>
                    <p className="text-sm text-gray-500">Class {child.class} • Roll: {child.roll_no}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <Printer size={16} />
                    Print
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    <Download size={16} />
                    Download PDF
                  </button>
                </div>
              </div>
            </div>

            {/* Exam Selector */}
            <div className="flex flex-wrap gap-2 mb-6">
              {results.map((exam) => (
                <button
                  key={exam.id}
                  onClick={() => setSelectedExam(exam)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    selectedExam?.id === exam.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {exam.name}
                </button>
              ))}
            </div>

            {selectedExam && (
              <>
                {/* Exam Summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Total Marks</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedExam.total_marks}</p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Obtained</p>
                    <p className="text-2xl font-bold text-blue-600">{selectedExam.obtained_marks}</p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Percentage</p>
                    <p className={`text-2xl font-bold ${getPerformanceColor(selectedExam.percentage)}`}>
                      {selectedExam.percentage}%
                    </p>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Grade</p>
                    <p className={`text-2xl font-bold ${getGradeColor(selectedExam.grade)}`}>
                      {selectedExam.grade}
                    </p>
                  </div>
                </div>

                {/* Subject-wise Marks */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900">Subject-wise Marks</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Max Marks</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Obtained</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Percentage</th>
                          <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Grade</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Teacher's Comment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedExam.subjects?.map((subject, index) => (
                          <tr key={index} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{subject.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-600 text-right">{subject.max_marks}</td>
                            <td className="px-4 py-3 text-sm font-semibold text-gray-900 text-right">{subject.obtained}</td>
                            <td className={`px-4 py-3 text-sm font-medium text-right ${getPerformanceColor(subject.percentage)}`}>
                              {subject.percentage}%
                            </td>
                            <td className="px-4 py-3 text-center">
                              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getGradeColor(subject.grade)}`}>
                                {subject.grade}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600">{subject.comment || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Teacher's Comments */}
                {selectedExam.comments && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-start gap-3">
                      <MessageSquare size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-blue-700">Teacher's Overall Comments</p>
                        <p className="text-sm text-blue-600 mt-1">{selectedExam.comments}</p>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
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