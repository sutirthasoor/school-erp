import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { Calendar, Clock, MapPin, User, BookOpen } from 'lucide-react';

export default function TimetableView() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState('Monday');

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const response = await api.get('/teachers/timetable');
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

  const getStatusColor = (class_) => {
    const now = new Date();
    const classTime = new Date();
    const [hours, minutes] = class_.start_time.split(':');
    classTime.setHours(parseInt(hours), parseInt(minutes));
    
    const endTime = new Date();
    const [endHours, endMinutes] = class_.end_time.split(':');
    endTime.setHours(parseInt(endHours), parseInt(endMinutes));
    
    if (now > endTime) return 'bg-gray-100 border-gray-200 text-gray-500';
    if (now >= classTime && now <= endTime) return 'bg-green-100 border-green-300 text-green-700';
    return 'bg-blue-50 border-blue-100';
  };

  const getStatusBadge = (class_) => {
    const now = new Date();
    const classTime = new Date();
    const [hours, minutes] = class_.start_time.split(':');
    classTime.setHours(parseInt(hours), parseInt(minutes));
    
    const endTime = new Date();
    const [endHours, endMinutes] = class_.end_time.split(':');
    endTime.setHours(parseInt(endHours), parseInt(endMinutes));
    
    if (now > endTime) return { label: 'Completed', color: 'bg-gray-200 text-gray-600' };
    if (now >= classTime && now <= endTime) return { label: 'Ongoing', color: 'bg-green-500 text-white' };
    return { label: 'Upcoming', color: 'bg-blue-500 text-white' };
  };

  return (
    <AppLayout title="My Timetable">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Timetable</h2>
          <p className="text-gray-500">Your weekly teaching schedule</p>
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

        {/* Timetable */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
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
              {getDayClasses(selectedDay).map((class_, index) => {
                const status = getStatusBadge(class_);
                return (
                  <div key={index} className={`p-4 ${getStatusColor(class_)} transition-colors`}>
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Time */}
                      <div className="md:w-32 flex-shrink-0">
                        <p className="font-medium text-gray-900">{class_.start_time} - {class_.end_time}</p>
                      </div>

                      {/* Class Details */}
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-semibold text-gray-900">{class_.subject}</span>
                          <span className="text-sm text-gray-500">Class {class_.class}</span>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${status.color}`}>
                            {status.label}
                          </span>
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
                            <BookOpen size={14} className="text-gray-400" />
                            <span>{class_.section || 'Section A'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {status.label !== 'Completed' && (
                          <>
                            <button className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                              Take Attendance
                            </button>
                            <button className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                              View Roster
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200 flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span className="text-xs text-gray-600">Ongoing</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500" />
            <span className="text-xs text-gray-600">Upcoming</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-300" />
            <span className="text-xs text-gray-600">Completed</span>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}