import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  FileText, Eye, Download, CheckCircle, 
  XCircle, Search, Filter, AlertTriangle,
  MessageSquare, Star, Send
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function SubmissionReview() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [marks, setMarks] = useState('');

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await api.get('/teachers/submissions');
      setSubmissions(response.data.data || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSubmission = async (submissionId) => {
    try {
      await api.put(`/teachers/submissions/${submissionId}`, {
        marks_obtained: parseFloat(marks),
        feedback: feedback,
        status: 'graded'
      });
      alert('Submission graded successfully!');
      fetchSubmissions();
      setSelectedSubmission(null);
      setFeedback('');
      setMarks('');
    } catch (error) {
      console.error('Error grading submission:', error);
      alert('Failed to grade submission');
    }
  };

  const handleFlagPlagiarism = async (submissionId) => {
    try {
      await api.put(`/teachers/submissions/${submissionId}/flag`);
      alert('Submission flagged for plagiarism review');
      fetchSubmissions();
    } catch (error) {
      console.error('Error flagging submission:', error);
    }
  };

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.assignment_title?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || submission.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'submitted': return 'bg-yellow-100 text-yellow-700';
      case 'graded': return 'bg-green-100 text-green-700';
      case 'flagged': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <AppLayout title="Submission Review">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Submission Review</h2>
            <p className="text-gray-500">Grade and provide feedback on student submissions</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {submissions.filter(s => s.status === 'submitted').length} pending review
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
                placeholder="Search by student or assignment..."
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
            <option value="submitted">Pending Review</option>
            <option value="graded">Graded</option>
            <option value="flagged">Flagged</option>
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submissions List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="px-4 py-4 animate-pulse">
                      <div className="h-16 bg-gray-100 rounded" />
                    </div>
                  ))
                ) : filteredSubmissions.length === 0 ? (
                  <div className="px-4 py-12 text-center text-gray-500">
                    <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>No submissions found</p>
                  </div>
                ) : (
                  filteredSubmissions.map((submission) => (
                    <div
                      key={submission.id}
                      onClick={() => setSelectedSubmission(submission)}
                      className={`px-4 py-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedSubmission?.id === submission.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-gray-900">{submission.student_name}</p>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(submission.status)}`}>
                              {submission.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{submission.assignment_title}</p>
                          <p className="text-xs text-gray-400">Submitted: {formatDate(submission.submitted_at)}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {submission.status === 'flagged' && (
                            <AlertTriangle size={16} className="text-red-500" />
                          )}
                          <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                            <Eye size={14} className="text-gray-400" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Submission Detail / Grading Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden sticky top-6">
              {selectedSubmission ? (
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Grade Submission</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-500">Student</p>
                      <p className="font-medium text-gray-900">{selectedSubmission.student_name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Assignment</p>
                      <p className="font-medium text-gray-900">{selectedSubmission.assignment_title}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Submitted</p>
                      <p className="text-sm text-gray-600">{formatDate(selectedSubmission.submitted_at)}</p>
                    </div>

                    {/* Attachments */}
                    {selectedSubmission.attachments?.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-500 mb-2">Attachments</p>
                        <div className="space-y-1">
                          {selectedSubmission.attachments.map((file, index) => (
                            <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              <FileText size={14} className="text-blue-500" />
                              <span className="text-sm text-gray-600 flex-1 truncate">{file.name}</span>
                              <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                                <Download size={14} className="text-gray-400" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Grading */}
                    {selectedSubmission.status !== 'graded' && (
                      <div className="border-t border-gray-100 pt-4 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Marks</label>
                          <input
                            type="number"
                            min="0"
                            max={selectedSubmission.max_marks || 100}
                            value={marks}
                            onChange={(e) => setMarks(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                            placeholder="Enter marks"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Feedback</label>
                          <textarea
                            rows="3"
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                            placeholder="Provide feedback for the student..."
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleGradeSubmission(selectedSubmission.id)}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                          >
                            <CheckCircle size={16} />
                            Grade & Submit
                          </button>
                          <button
                            onClick={() => handleFlagPlagiarism(selectedSubmission.id)}
                            className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          >
                            <AlertTriangle size={16} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Already Graded */}
                    {selectedSubmission.status === 'graded' && (
                      <div className="border-t border-gray-100 pt-4">
                        <div className="p-3 bg-green-50 rounded-lg">
                          <p className="text-sm font-medium text-green-700">Already Graded</p>
                          <p className="text-2xl font-bold text-green-700">
                            {selectedSubmission.marks_obtained}/{selectedSubmission.max_marks}
                          </p>
                          {selectedSubmission.feedback && (
                            <p className="text-sm text-gray-600 mt-2">{selectedSubmission.feedback}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                  <p>Select a submission to review</p>
                  <p className="text-sm">Click on any submission from the list</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}