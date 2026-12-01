import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  Calendar, ChevronLeft, ChevronRight,
  MapPin, Clock, Bell, CheckCircle,
  AlertCircle, Filter, Search
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function SchoolCalendar() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchEvents();
  }, [currentMonth]);

  const fetchEvents = async () => {
    try {
      const month = currentMonth.getMonth() + 1;
      const year = currentMonth.getFullYear();
      const response = await api.get(`/parents/calendar?month=${month}&year=${year}`);
      setEvents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { daysInMonth, firstDay };
  };

  const { daysInMonth, firstDay } = getDaysInMonth(currentMonth);

  const getEventsForDay = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(e => e.date === dateStr);
  };

  const getEventColor = (type) => {
    switch(type) {
      case 'holiday': return 'bg-red-100 border-red-300';
      case 'exam': return 'bg-yellow-100 border-yellow-300';
      case 'ptm': return 'bg-blue-100 border-blue-300';
      case 'event': return 'bg-green-100 border-green-300';
      default: return 'bg-gray-100 border-gray-300';
    }
  };

  const getEventDotColor = (type) => {
    switch(type) {
      case 'holiday': return 'bg-red-500';
      case 'exam': return 'bg-yellow-500';
      case 'ptm': return 'bg-blue-500';
      case 'event': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const filteredEvents = events.filter(event => 
    filterType === 'all' || event.type === filterType
  );

  const changeMonth = (delta) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + delta);
    setCurrentMonth(newDate);
  };

  return (
    <AppLayout title="School Calendar">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">School Calendar</h2>
            <p className="text-gray-500">View holidays, PTM dates, and events</p>
          </div>
          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none text-sm"
            >
              <option value="all">All Events</option>
              <option value="holiday">Holidays</option>
              <option value="exam">Exams</option>
              <option value="ptm">PTM</option>
              <option value="event">Events</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="font-semibold text-gray-900">
                    {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </span>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
                <button
                  onClick={() => setCurrentMonth(new Date())}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  Today
                </button>
              </div>

              <div className="p-4">
                <div className="grid grid-cols-7 gap-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                      {day}
                    </div>
                  ))}
                  
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square" />
                  ))}
                  
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dayEvents = getEventsForDay(day);
                    const isToday = new Date().getDate() === day && 
                                   new Date().getMonth() === currentMonth.getMonth() &&
                                   new Date().getFullYear() === currentMonth.getFullYear();
                    
                    return (
                      <div
                        key={day}
                        className={`aspect-square p-1 rounded-lg border transition-colors ${
                          isToday ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:border-gray-200'
                        }`}
                      >
                        <div className="flex flex-col items-center h-full">
                          <span className={`text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
                            {day}
                          </span>
                          <div className="flex flex-wrap gap-0.5 mt-0.5">
                            {dayEvents.slice(0, 3).map((event, idx) => (
                              <div
                                key={idx}
                                className={`w-1.5 h-1.5 rounded-full ${getEventDotColor(event.type)}`}
                                title={event.title}
                              />
                            ))}
                            {dayEvents.length > 3 && (
                              <span className="text-[8px] text-gray-400">+{dayEvents.length - 3}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <span className="text-xs text-gray-600">Holiday</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <span className="text-xs text-gray-600">Exam</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500" />
                  <span className="text-xs text-gray-600">PTM</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                  <span className="text-xs text-gray-600">Event</span>
                </div>
              </div>
            </div>
          </div>

          {/* Events List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-sm font-medium text-gray-700">Upcoming Events</p>
              </div>
              <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-4 py-3 animate-pulse">
                      <div className="h-16 bg-gray-100 rounded" />
                    </div>
                  ))
                ) : filteredEvents.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    <Calendar size={32} className="mx-auto text-gray-300 mb-2" />
                    <p>No events scheduled</p>
                  </div>
                ) : (
                  filteredEvents.slice(0, 10).map((event, index) => (
                    <div key={index} className={`px-4 py-3 ${getEventColor(event.type)} border-l-4`}>
                      <div className="flex items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm">{event.title}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                            <Calendar size={12} />
                            <span>{formatDate(event.date)}</span>
                          </div>
                          {event.description && (
                            <p className="text-xs text-gray-600 mt-1">{event.description}</p>
                          )}
                          {event.location && (
                            <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                              <MapPin size={10} />
                              <span>{event.location}</span>
                            </div>
                          )}
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          event.type === 'holiday' ? 'bg-red-100 text-red-700' :
                          event.type === 'exam' ? 'bg-yellow-100 text-yellow-700' :
                          event.type === 'ptm' ? 'bg-blue-100 text-blue-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {event.type}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}