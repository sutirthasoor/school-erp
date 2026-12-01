import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye,
  Calendar, BookOpen, Filter, Download,
  CheckCircle, AlertCircle, Clock,
  ChevronRight, Users, FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../../../utils/helpers';

export default function ExamList() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ class: '', subject: '', status: '' });
  const [selectedExams, setSelectedExams] = useState([]);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await api.get('/admin/exams');
      setExams(response.data.data || []);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this exam? This will also delete all associated results.')) {
      try {
        await api.delete(`/admin/exams/${id}`);
        fetchExams();
      } catch (error) {
        console.error('Error deleting exam:', error);
        alert('Failed to delete exam. Please try again.');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedExams.length} exams and their results?`)) {
      try {
        await api.post('/admin/exams/bulk-delete', { ids: selectedExams });
        setSelectedExams([]);
        fetchExams();
      } catch (error) {
        console.error('Error deleting exams:', error);
        alert('Failed to delete exams.');
      }
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedExams(filteredExams.map(e => e.id));
    } else {
      setSelectedExams([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedExams(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const getStatusInfo = (date) => {
    const examDate = new Date(date);
    const today = new Date();
    const diffDays = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return { label: 'Completed', color: 'bg-gray-100 text-gray-600', icon: CheckCircle };
    }
    if (diffDays === 0) {
      return { label: 'Today', color: 'bg-red-100 text-red-700', icon: AlertCircle };
    }
    if (diffDays <= 3) {
      return { label: 'Upcoming (3 days)', color: 'bg-orange-100 text-orange-700', icon: Clock };
    }
    if (diffDays <= 7) {
      return { label: 'This Week', color: 'bg-yellow-100 text-yellow-700', icon: Clock };
    }
    return { label: 'Scheduled', color: 'bg-green-100 text-green-700', icon: Calendar };
  };

  const filteredExams = exams.filter(exam => {
    const matchesSearch = exam.exam_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         exam.exam_type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = !filters.class || exam.class === filters.class;
    const matchesSubject = !filters.subject || exam.subject === filters.subject;
    const matchesStatus = !filters.status || getStatusInfo(exam.date).label === filters.status;
    return matchesSearch && matchesClass && matchesSubject && matchesStatus;
  });

  const uniqueClasses = [...new Set(exams.map(e => e.class).filter(Boolean))];
  const uniqueSubjects = [...new Set(exams.map(e => e.subject).filter(Boolean))];
  const uniqueStatuses = ['Completed', 'Today', 'This Week', 'Upcoming (3 days)', 'Scheduled'];

  return (
    <AppLayout title="Exam Management">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Exam Management</h2>
            <p className="text-gray-500">Create and manage all exams</p>
          </div>
          <div className="flex gap-2">
            {selectedExams.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 size={16} />
                Delete Selected ({selectedExams.length})
              </button>
            )}
            <Link to="/admin/exams/create">
              <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                <Plus size={18} />
                Create Exam
              </button>
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search exams by name, subject, or type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={filters.class}
            onChange={(e) => setFilters({ ...filters, class: e.target.value })}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-red-500 outline-none"
          >
            <option value="">All Classes</option>
            {uniqueClasses.map(cls => (
              <option key={cls} value={cls}>Class {cls}</option>
            ))}
          </select>
          <select
            value={filters.subject}
            onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-red-500 outline-none"
          >
            <option value="">All Subjects</option>
            {uniqueSubjects.map(sub => (
              <option key={sub} value={sub}>{sub}</option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-red-500 outline-none"
          >
            <option value="">All Status</option>
            {uniqueStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Download size={16} />
            Export
          </button>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredExams.length} of {exams.length} exams
        </p>

        {/* Exams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                  <div className="w-20 h-6 bg-gray-200 rounded" />
                </div>
                <div className="mt-4 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))
          ) : filteredExams.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-lg font-medium">No exams found</p>
              <p className="text-sm">Create your first exam to get started</p>
              <Link to="/admin/exams/create">
                <button className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                  + Create Exam
                </button>
              </Link>
            </div>
          ) : (
            filteredExams.map((exam) => {
              const statusInfo = getStatusInfo(exam.date);
              const StatusIcon = statusInfo.icon;
              const hasResults = exam.result_count > 0;
              
              return (
                <div key={exam.id} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow group">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedExams.includes(exam.id)}
                          onChange={() => handleSelectOne(exam.id)}
                          className="rounded border-gray-300 text-red-600 focus:ring-red-500 flex-shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <h3 className="font-semibold text-gray-900 truncate">{exam.exam_name}</h3>
                      </div>
                      <p className="text-sm text-gray-500">{exam.subject}</p>
                    </div>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusInfo.color} flex-shrink-0`}>
                      <StatusIcon size={12} />
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-gray-400" />
                      <span>Class {exam.class}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-gray-400" />
                      <span>{formatDate(exam.date)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-gray-400" />
                      <span>Max: {exam.max_marks} • Passing: {exam.passing_marks}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BookOpen size={14} className="text-gray-400" />
                      <span className="capitalize">{exam.exam_type}</span>
                    </div>
                  </div>

                  {/* Results Status */}
                  <div className="mt-3 p-2 bg-gray-50 rounded-lg flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      {hasResults ? `${exam.result_count} results entered` : 'No results entered yet'}
                    </span>
                    {hasResults && (
                      <span className="text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle size={12} />
                        {exam.passed_count || 0} passed
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                    <Link to={`/admin/exams/${exam.id}/results`} className="flex-1">
                      <button className="w-full flex items-center justify-center gap-2 px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        <Eye size={14} />
                        Results
                      </button>
                    </Link>
                    <Link to={`/admin/exams/edit/${exam.id}`}>
                      <button className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors">
                        <Edit size={16} />
                      </button>
                    </Link>
                    <button
                      onClick={() => handleDelete(exam.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-500">
            Showing 1-{Math.min(12, filteredExams.length)} of {filteredExams.length}
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">Previous</button>
            <button className="px-3 py-1 bg-red-600 text-white rounded-lg text-sm">1</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">2</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">3</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">Next</button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}