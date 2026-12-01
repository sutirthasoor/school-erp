import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Search, Plus, Edit, Trash2, 
  Download, Upload, Save, Eye,
  Filter, User, CheckCircle, AlertCircle
} from 'lucide-react';
import { formatDate } from '../../../../utils/helpers';

export default function ExamResults() {
  const { id } = useParams();
  const [exam, setExam] = useState(null);
  const [results, setResults] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    marks_obtained: '',
    grade: '',
    remarks: ''
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [examRes, resultsRes, studentsRes] = await Promise.all([
        api.get(`/admin/exams/${id}`),
        api.get(`/admin/exams/${id}/results`),
        api.get(`/admin/exams/${id}/students`)
      ]);
      setExam(examRes.data.data);
      setResults(resultsRes.data.data || []);
      setStudents(studentsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddResult = async (studentId) => {
    setSaving(true);
    try {
      await api.post(`/admin/exams/${id}/results`, {
        student_id: studentId,
        marks_obtained: parseInt(formData.marks_obtained) || 0,
        grade: formData.grade || '',
        remarks: formData.remarks || ''
      });
      alert('Result added successfully!');
      fetchData();
      setSelectedStudent(null);
      setFormData({ marks_obtained: '', grade: '', remarks: '' });
    } catch (error) {
      console.error('Error adding result:', error);
      alert('Failed to add result. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateResult = async (resultId) => {
    setSaving(true);
    try {
      await api.put(`/admin/exams/results/${resultId}`, formData);
      alert('Result updated successfully!');
      fetchData();
      setSelectedStudent(null);
      setFormData({ marks_obtained: '', grade: '', remarks: '' });
    } catch (error) {
      console.error('Error updating result:', error);
      alert('Failed to update result. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResult = async (resultId) => {
    if (window.confirm('Are you sure you want to delete this result?')) {
      try {
        await api.delete(`/admin/exams/results/${resultId}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting result:', error);
        alert('Failed to delete result.');
      }
    }
  };

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post(`/admin/exams/${id}/results/bulk`, formData);
      alert('Bulk upload successful!');
      fetchData();
    } catch (error) {
      console.error('Error uploading results:', error);
      alert('Failed to upload results. Please check file format.');
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get(`/admin/exams/${id}/results/export`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `exam_results_${id}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting results:', error);
      alert('Failed to export results.');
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

  const getStatusColor = (marks, passing) => {
    return marks >= passing ? 'text-green-600' : 'text-red-600';
  };

  const filteredStudents = students.filter(student =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.roll_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const hasResult = (studentId) => {
    return results.some(r => r.student_id === studentId);
  };

  const getResult = (studentId) => {
    return results.find(r => r.student_id === studentId);
  };

  if (loading) {
    return (
      <AppLayout title="Exam Results">
        <div className="p-6 max-w-7xl mx-auto">
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Exam Results">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <Link to="/admin/exams">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <ArrowLeft size={20} />
              </button>
            </Link>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{exam?.exam_name}</h2>
              <p className="text-gray-500">
                {exam?.subject} • Class {exam?.class} • {formatDate(exam?.date)}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download size={16} />
              Export
            </button>
            <label className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
              <Upload size={16} />
              Bulk Upload
              <input
                type="file"
                accept=".csv,.xlsx"
                onChange={handleBulkUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Total Students</p>
            <p className="text-2xl font-bold text-gray-900">{students.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Results Entered</p>
            <p className="text-2xl font-bold text-blue-600">{results.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Passed</p>
            <p className="text-2xl font-bold text-green-600">
              {results.filter(r => r.marks_obtained >= exam?.passing_marks).length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Failed</p>
            <p className="text-2xl font-bold text-red-600">
              {results.filter(r => r.marks_obtained < exam?.passing_marks).length}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Results Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marks</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                      No students found
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const result = getResult(student.id);
                    const hasResult_ = hasResult(student.id);
                    return (
                      <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-mono text-gray-600">{student.roll_no}</td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{student.name}</td>
                        <td className="px-4 py-3">
                          {hasResult_ ? (
                            <span className={`font-semibold ${getStatusColor(result.marks_obtained, exam?.passing_marks)}`}>
                              {result.marks_obtained}/{exam?.max_marks}
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {hasResult_ ? (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getGradeColor(result.grade)}`}>
                              {result.grade || 'N/A'}
                            </span>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {hasResult_ ? (
                            <span className={`flex items-center gap-1 text-xs font-medium ${
                              result.marks_obtained >= exam?.passing_marks ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {result.marks_obtained >= exam?.passing_marks ? (
                                <CheckCircle size={14} />
                              ) : (
                                <AlertCircle size={14} />
                              )}
                              {result.marks_obtained >= exam?.passing_marks ? 'Passed' : 'Failed'}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">Not Entered</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {hasResult_ ? (result.remarks || '—') : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-center gap-1">
                            {!hasResult_ ? (
                              <button
                                onClick={() => setSelectedStudent(student)}
                                className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                              >
                                <Plus size={16} />
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => {
                                    setSelectedStudent(student);
                                    setFormData({
                                      marks_obtained: result.marks_obtained,
                                      grade: result.grade || '',
                                      remarks: result.remarks || ''
                                    });
                                  }}
                                  className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                                >
                                  <Edit size={16} />
                                </button>
                                <button
                                  onClick={() => handleDeleteResult(result.id)}
                                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add/Edit Result Modal */}
        {selectedStudent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {hasResult(selectedStudent.id) ? 'Edit Result' : 'Add Result'}
                  </h3>
                  <p className="text-sm text-gray-500">{selectedStudent.name}</p>
                </div>
                <button
                  onClick={() => {
                    setSelectedStudent(null);
                    setFormData({ marks_obtained: '', grade: '', remarks: '' });
                  }}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <XCircle size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Marks Obtained *</label>
                  <input
                    type="number"
                    min="0"
                    max={exam?.max_marks}
                    value={formData.marks_obtained}
                    onChange={(e) => setFormData({ ...formData, marks_obtained: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    placeholder={`Max: ${exam?.max_marks}`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
                  <select
                    value={formData.grade}
                    onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                  >
                    <option value="">Select Grade</option>
                    <option value="A+">A+</option>
                    <option value="A">A</option>
                    <option value="B+">B+</option>
                    <option value="B">B</option>
                    <option value="C+">C+</option>
                    <option value="C">C</option>
                    <option value="D">D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                  <textarea
                    rows="2"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    placeholder="Enter remarks..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => {
                      if (hasResult(selectedStudent.id)) {
                        const result = getResult(selectedStudent.id);
                        handleUpdateResult(result.id);
                      } else {
                        handleAddResult(selectedStudent.id);
                      }
                    }}
                    disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save size={16} />
                    {saving ? 'Saving...' : 'Save Result'}
                  </button>
                  <button
                    onClick={() => {
                      setSelectedStudent(null);
                      setFormData({ marks_obtained: '', grade: '', remarks: '' });
                    }}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}