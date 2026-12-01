import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  FileText, Upload, Clock, CheckCircle, 
  XCircle, AlertCircle, Search, Filter,
  Download, Eye
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const response = await api.get('/students/assignments');
      setAssignments(response.data.data);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitWork = async (assignmentId) => {
    // Implementation for submitting work
    alert('Submit work functionality will open file upload dialog');
  };

  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || assignment.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusIcon = (status) => {
    switch(status) {
      case 'submitted': return <CheckCircle size={16} className="text-green-500" />;
      case 'graded': return <CheckCircle size={16} className="text-blue-500" />;
      case 'overdue': return <AlertCircle size={16} className="text-red-500" />;
      default: return <Clock size={16} className="text-orange-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'submitted': return 'bg-green-100 text-green-700';
      case 'graded': return 'bg-blue-100 text-blue-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      default: return 'bg-orange-100 text-orange-700';
    }
  };

  return (
    <AppLayout title="Assignments">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Assignments & Homework</h2>
            <p className="text-gray-500">Track and submit your assignments</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {assignments.filter(a => a.status === 'pending').length} pending
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search assignments..."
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

        {/* Assignments Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            ))
          ) : filteredAssignments.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <FileText size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-lg font-medium">No assignments found</p>
              <p className="text-sm">Check back later for new assignments</p>
            </div>
          ) : (
            filteredAssignments.map((assignment) => (
              <div key={assignment.id} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                    <p className="text-sm text-gray-500">{assignment.subject}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(assignment.status)}`}>
                    {getStatusIcon(assignment.status)}
                    {assignment.status}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <p>{assignment.description}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-400">Due: {formatDate(assignment.due_date)}</span>
                    <span className="text-xs text-gray-400">Max Marks: {assignment.max_marks}</span>
                  </div>
                </div>

                {/* Attachments */}
                {assignment.attachments?.length > 0 && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs font-medium text-gray-700 mb-2">Attachments</p>
                    <div className="flex flex-wrap gap-2">
                      {assignment.attachments.map((file, index) => (
                        <div key={index} className="flex items-center gap-1 px-2 py-1 bg-white rounded border border-gray-200">
                          <FileText size={12} className="text-blue-500" />
                          <span className="text-xs text-gray-600">{file.name}</span>
                          <Download size={12} className="text-gray-400 cursor-pointer hover:text-blue-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  {assignment.status === 'pending' && (
                    <button
                      onClick={() => handleSubmitWork(assignment.id)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Upload size={16} />
                      Submit Work
                    </button>
                  )}
                  {assignment.status === 'submitted' && (
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg cursor-not-allowed">
                      <Clock size={16} />
                      Awaiting Grading
                    </button>
                  )}
                  {assignment.status === 'graded' && (
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors">
                      <Eye size={16} />
                      View Feedback
                    </button>
                  )}
                  {assignment.attachments?.length > 0 && (
                    <button className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <Download size={16} className="text-gray-500" />
                    </button>
                  )}
                </div>

                {/* Feedback (if graded) */}
                {assignment.status === 'graded' && assignment.feedback && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs font-medium text-blue-700">Teacher's Feedback</p>
                    <p className="text-sm text-gray-700 mt-1">{assignment.feedback}</p>
                    <p className="text-xs text-gray-500 mt-1">Marks: {assignment.marks_obtained}/{assignment.max_marks}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}