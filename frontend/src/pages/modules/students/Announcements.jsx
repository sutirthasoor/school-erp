import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { Bell, Calendar, Pin, ChevronRight, AlertCircle } from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const response = await api.get('/students/announcements');
      setAnnouncements(response.data.data);
    } catch (error) {
      console.error('Error fetching announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    if (filter === 'school') return announcement.type === 'school';
    if (filter === 'class') return announcement.type === 'class';
    return true;
  });

  const getTypeColor = (type) => {
    switch(type) {
      case 'school': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'class': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <AppLayout title="Announcements">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Announcements</h2>
            <p className="text-gray-500">School-wide and class-specific updates</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilter('school')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'school' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              School
            </button>
            <button
              onClick={() => setFilter('class')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                filter === 'class' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Class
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
          ) : filteredAnnouncements.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
              <Bell size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-lg font-medium text-gray-900">No announcements</p>
              <p className="text-sm text-gray-500">Check back later for updates</p>
            </div>
          ) : (
            filteredAnnouncements.map((announcement, index) => (
              <div key={index} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {announcement.pinned ? (
                      <Pin size={20} className="text-amber-500" />
                    ) : (
                      <Bell size={20} className="text-blue-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{announcement.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getTypeColor(announcement.type)}`}>
                        {announcement.type}
                      </span>
                      {announcement.pinned && (
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                          Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-2">{announcement.message}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} />
                        {formatDate(announcement.date)}
                      </span>
                      {announcement.author && (
                        <span>By: {announcement.author}</span>
                      )}
                    </div>
                    {announcement.attachments?.length > 0 && (
                      <div className="mt-3 flex gap-2">
                        {announcement.attachments.map((file, idx) => (
                          <span key={idx} className="text-xs text-blue-600 hover:text-blue-700 cursor-pointer">
                            📎 {file}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <ChevronRight size={20} className="text-gray-300 flex-shrink-0" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}