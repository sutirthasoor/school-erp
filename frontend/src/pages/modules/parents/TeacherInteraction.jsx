import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, MessageSquare, Send,
  User, CheckCheck, Clock, Search,
  Filter, Paperclip
} from 'lucide-react';
import { formatDate, formatDateTime } from '../../../utils/helpers';

export default function TeacherInteraction() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, [childId]);

  const fetchData = async () => {
    try {
      const response = await api.get(`/parents/children/${childId}/teachers`);
      setChild(response.data.child);
      setTeachers(response.data.teachers || []);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (teacherId) => {
    try {
      const response = await api.get(`/parents/children/${childId}/messages/${teacherId}`);
      setMessages(response.data.messages || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleTeacherSelect = (teacher) => {
    setSelectedTeacher(teacher);
    fetchMessages(teacher.id);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedTeacher) return;
    setSending(true);
    try {
      const response = await api.post(`/parents/children/${childId}/messages`, {
        teacher_id: selectedTeacher.id,
        message: newMessage
      });
      setMessages([...messages, response.data.message]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const filteredTeachers = teachers.filter(teacher =>
    teacher.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.subject?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout title="Teacher Interaction">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to="/parent/children" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ChevronLeft size={16} />
          Back to Children
        </Link>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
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
                  <h2 className="text-xl font-bold text-gray-900">{child.name}'s Teachers</h2>
                  <p className="text-sm text-gray-500">Class {child.class} • Send messages directly to teachers</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Teachers List */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                    <div className="relative">
                      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search teachers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                      />
                    </div>
                  </div>
                  <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                    {filteredTeachers.length === 0 ? (
                      <div className="px-4 py-8 text-center text-gray-500 text-sm">
                        <User size={32} className="mx-auto text-gray-300 mb-2" />
                        <p>No teachers found</p>
                      </div>
                    ) : (
                      filteredTeachers.map((teacher) => (
                        <div
                          key={teacher.id}
                          onClick={() => handleTeacherSelect(teacher)}
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                            selectedTeacher?.id === teacher.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-600">
                                {teacher.name?.charAt(0) || 'T'}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 truncate">{teacher.name}</p>
                              <p className="text-xs text-gray-500">{teacher.subject}</p>
                            </div>
                            {teacher.unread > 0 && (
                              <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                                {teacher.unread}
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden h-[500px] flex flex-col">
                  {/* Header */}
                  <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">
                          {selectedTeacher ? `${selectedTeacher.name} - ${selectedTeacher.subject}` : 'Select a teacher'}
                        </p>
                        {selectedTeacher && (
                          <p className="text-xs text-gray-500">
                            {selectedTeacher.email} • {selectedTeacher.phone}
                          </p>
                        )}
                      </div>
                      {selectedTeacher && (
                        <div className="flex gap-2">
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <CheckCheck size={12} />
                            Read receipts enabled
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {!selectedTeacher ? (
                      <div className="text-center py-12 text-gray-500">
                        <MessageSquare size={48} className="mx-auto text-gray-300 mb-3" />
                        <p>Select a teacher to start messaging</p>
                        <p className="text-sm">Click on any teacher from the list</p>
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <MessageSquare size={48} className="mx-auto text-gray-300 mb-3" />
                        <p>No messages yet</p>
                        <p className="text-sm">Send a message to start the conversation</p>
                      </div>
                    ) : (
                      messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.sender === 'parent' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[70%] p-3 rounded-lg ${
                            msg.sender === 'parent'
                              ? 'bg-blue-600 text-white rounded-br-none'
                              : 'bg-gray-100 text-gray-900 rounded-bl-none'
                          }`}>
                            <p className="text-sm">{msg.content}</p>
                            <div className={`flex items-center gap-1 mt-1 text-xs ${
                              msg.sender === 'parent' ? 'text-blue-200' : 'text-gray-400'
                            }`}>
                              <span>{formatDateTime(msg.timestamp)}</span>
                              {msg.sender === 'parent' && (
                                <CheckCheck size={12} className={msg.read ? 'text-blue-200' : 'text-blue-400'} />
                              )}
                              {msg.sender === 'parent' && msg.read && (
                                <span className="text-[10px]">Read</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Input */}
                  <div className="border-t border-gray-100 p-4">
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Paperclip size={18} className="text-gray-400" />
                      </button>
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder={
                          selectedTeacher ? 'Type your message...' : 'Select a teacher to start'
                        }
                        disabled={!selectedTeacher}
                        className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={sending || !selectedTeacher || !newMessage.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                      >
                        <Send size={18} />
                        {sending ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-gray-400">
                      <span>Press Enter to send</span>
                      <span>•</span>
                      <span>Teachers will see your message with read receipt</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <MessageSquare size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Child not found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}