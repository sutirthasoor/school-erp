import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, FileText, Clock,
  CheckCircle, XCircle, Download,
  Eye, Filter, Search
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function HomeworkView() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHomework();
  }, [childId]);

  const fetchHomework = async () => {
    try {
      const response = await api.get(`/parents/children/${childId}/homework`);
      setChild(response.data.child);
      setHomework(response.data.homework || []);
    } catch (error) {
      console.error('Error fetching homework:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHomework = homework.filter(item => {
    const matchesSearch = item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'submitted': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      case 'graded': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'submitted': return <CheckCircle size={14} className="text-green-500" />;
      case 'pending': return <Clock size={14} className="text-yellow-500" />;
      case 'overdue': return <XCircle size={14} className="text-red-500" />;
      case 'graded': return <CheckCircle size={14} className="text-blue-500" />;
      default: return null;
    }
  };

  return (
    <AppLayout title="Homework">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to="/parent/children" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ChevronLeft size={16} />
          Back to Children
        </Link>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
          </div>
        ) : child ? (
          <>
            {/* Header */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <span className="text-lg font-bold text-blue-600">
                    {child.name?.charAt(0) || 'S'}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{child.name}'s Homework</h2>
                  <p className="text-sm text-gray-500">Class {child.class} • View assignments and submissions</p>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search homework..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                  />
                </div>
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="submitted">Submitted</option>
                <option value="graded">Graded</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>

            {/* Homework List */}
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="divide-y divide-gray-100">
                {filteredHomework.length === 0 ? (
                  <div className="px-6 py-12 text-center text-gray-500">
                    <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>No homework found</p>
                    <p className="text-sm">Check back later for new assignments</p>
                  </div>
                ) : (
                  filteredHomework.map((item) => (
                    <div key={item.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="flex flex-col md:flex-row md:items-center gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <FileText size={16} className="text-gray-400" />
                            <h4 className="font-semibold text-gray-900">{item.title}</h4>
                            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                              {getStatusIcon(item.status)}
                              {item.status}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-3 text-sm text-gray-500 mt-1">
                            <span>Subject: {item.subject}</span>
                            <span>Due: {formatDate(item.due_date)}</span>
                            {item.submitted_date && (
                              <span className="text-green-600">Submitted: {formatDate(item.submitted_date)}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {item.attachments?.length > 0 && (
                            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                              <Download size={16} className="text-gray-500" />
                            </button>
                          )}
                          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            <Eye size={16} className="text-gray-500" />
                          </button>
                          {item.status === 'graded' && item.marks && (
                            <span className="text-sm font-semibold text-blue-600">
                              {item.marks}/{item.max_marks}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <FileText size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Child not found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}