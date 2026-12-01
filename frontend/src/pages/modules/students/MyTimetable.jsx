import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { Calendar, Clock, MapPin, User } from 'lucide-react';

export default function MyTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('Monday');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const response = await api.get('/students/timetable');
      setTimetable(response.data.data);
    } catch (error) {
      console.error('Error fetching timetable:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDayClasses = (day) => {
    return timetable.filter(item => item.day === day);
  };

  const getColorForSubject = (subject) => {
    const colors = {
      'Mathematics': 'bg-blue-100 border-blue-300 text-blue-700',
      'Science': 'bg-green-100 border-green-300 text-green-700',
      'English': 'bg-purple-100 border-purple-300 text-purple-700',
      'History': 'bg-amber-100 border-amber-300 text-amber-700',
      'Geography': 'bg-teal-100 border-teal-300 text-teal-700',
      'Physics': 'bg-indigo-100 border-indigo-300 text-indigo-700',
      'Chemistry': 'bg-cyan-100 border-cyan-300 text-cyan-700',
      'Biology': 'bg-emerald-100 border-emerald-300 text-emerald-700',
      'Computer Science': 'bg-rose-100 border-rose-300 text-rose-700',
      'Physical Education': 'bg-orange-100 border-orange-300 text-orange-700',
      'Art': 'bg-pink-100 border-pink-300 text-pink-700',
      'Music': 'bg-violet-100 border-violet-300 text-violet-700',
    };
    return colors[subject] || 'bg-gray-100 border-gray-300 text-gray-700';
  };

  return (
    <AppLayout title="My Timetable">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Timetable</h2>
          <p className="text-gray-500">Your weekly class schedule</p>
        </div>

        {/* Day Selector */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {days.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                selectedDay === day
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {day}
            </button>
          ))}
        </div>

        {/* Timetable Grid */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-20 bg-gray-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : getDayClasses(selectedDay).length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Calendar size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-lg font-medium">No classes on {selectedDay}</p>
              <p className="text-sm">Enjoy your day off! 🎉</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {getDayClasses(selectedDay).map((class_, index) => (
                <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start gap-4">
                    {/* Time */}
                    <div className="w-32 flex-shrink-0">
                      <p className="font-medium text-gray-900">{class_.start_time} - {class_.end_time}</p>
                    </div>

                    {/* Class Details */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className={`px-3 py-1 rounded-lg text-sm font-medium border ${getColorForSubject(class_.subject)}`}>
                          {class_.subject}
                        </span>
                        <span className="text-sm text-gray-500">{class_.class}</span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <User size={14} className="text-gray-400" />
                          <span>{class_.teacher}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin size={14} className="text-gray-400" />
                          <span>Room {class_.room}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={14} className="text-gray-400" />
                          <span>{class_.duration} mins</span>
                        </div>
                      </div>
                    </div>

                    {/* Status */}
                    {class_.is_today && (
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                        Today
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-sm font-medium text-gray-700 mb-2">Legend</p>
          <div className="flex flex-wrap gap-3">
            {['Mathematics', 'Science', 'English', 'History', 'Geography', 'Physics', 'Chemistry', 'Biology', 'Computer Science'].map((subject) => (
              <div key={subject} className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded ${getColorForSubject(subject)}`} />
                <span className="text-xs text-gray-600">{subject}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}