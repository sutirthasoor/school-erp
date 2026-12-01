import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { Calendar, Clock, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { formatDate, formatDateTime } from '../../../utils/helpers';

export default function ExamSchedule() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming');

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const response = await api.get('/students/exams');
      setExams(response.data.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredExams = exams.filter(exam => {
    if (filter === 'upcoming') {
      return new Date(exam.date) >= new Date();
    }
    if (filter === 'completed') {
      return new Date(exam.date) < new Date();
    }
    return true;
  });

  const getStatusColor = (date) => {
    const examDate = new Date(date);
    const today = new Date();
    const diffDays = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'bg-gray-100 text-gray-500';
    if (diffDays <= 3) return 'bg-red-100 text-red-700';
    if (diffDays <= 7) return 'bg-yellow-100 text-yellow-700';
    return 'bg-green-100 text-green-700';
  };

  const getStatusText = (date) => {
    const examDate = new Date(date);
    const today = new Date();
    const diffDays = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Completed';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays <= 3) return 'In 3 days';
    if (diffDays <= 7) return 'In 1 week';
    return `In ${diffDays} days`;
  };

  return (
    <AppLayout title="Exam Schedule">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Exam Schedule</h2>
            <p className="text-gray-500">View upcoming and completed exams</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('upcoming')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'upcoming' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Upcoming
            </button>
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            ))
          ) : filteredExams.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
              <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-lg font-medium text-gray-900">No exams scheduled</p>
              <p className="text-sm text-gray-500">Check back later for updates</p>
            </div>
          ) : (
            filteredExams.map((exam, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{exam.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(exam.date)}`}>
                        {getStatusText(exam.date)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock size={14} className="text-gray-400" />
                        <span>{formatDateTime(exam.date)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={14} className="text-gray-400" />
                        <span>Room: {exam.room || 'TBA'}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">Subject:</span>
                        <span>{exam.subject}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Duration</p>
                      <p className="font-medium text-gray-900">{exam.duration || '2 hours'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Max Marks</p>
                      <p className="font-medium text-gray-900">{exam.max_marks || 100}</p>
                    </div>
                    {exam.seating && (
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Seat</p>
                        <p className="font-medium text-gray-900">{exam.seating}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional Info */}
                {exam.instructions && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-sm text-blue-700">
                      <AlertCircle size={14} className="inline mr-1" />
                      {exam.instructions}
                    </p>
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