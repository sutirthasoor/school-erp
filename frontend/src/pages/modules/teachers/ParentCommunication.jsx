import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  Send, MessageSquare, Users, Mail, 
  Phone, Search, CheckCheck, Clock,
  Filter, Plus, X
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function ParentCommunication() {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isBulkMode, setIsBulkMode] = useState(false);
  const [selectedParents, setSelectedParents] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sectionsRes, convRes] = await Promise.all([
        api.get('/teachers/sections'),
        api.get('/teachers/conversations')
      ]);
      setSections(sectionsRes.data.data || []);
      setConversations(convRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchParents = async (sectionId) => {
    try {
      const response = await api.get(`/teachers/sections/${sectionId}/parents`);
      setSelectedParents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching parents:', error);
    }
  };

  const handleSectionSelect = (sectionId) => {
    setSelectedSection(sectionId);
    if (sectionId) {
      fetchParents(sectionId);
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const payload = {
        message: message,
        recipients: isBulkMode ? selectedParents.map(p => p.id) : [selectedConversation?.parent_id]
      };
      await api.post('/teachers/communication', payload);
      setMessage('');
      alert('Message sent successfully!');
      fetchData();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.parent_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.student_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout title="Parent Communication">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Parent Communication</h2>
            <p className="text-gray-500">Communicate with parents via SMS or Email</p>
          </div>
          <button
            onClick={() => setIsBulkMode(!isBulkMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              isBulkMode ? 'bg-purple-600 text-white' : 'border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Users size={18} />
            {isBulkMode ? 'Bulk Mode ON' : 'Bulk Mode'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-sm font-medium text-gray-700">Recent Conversations</p>
              </div>
              
              {isBulkMode && (
                <div className="px-4 py-3 border-b border-gray-100 bg-purple-50">
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedSection}
                      onChange={(e) => handleSectionSelect(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-gray-200 focus:border-purple-500 outline-none text-sm"
                    >
                      <option value="">Select Section</option>
                      {sections.map((section) => (
                        <option key={section.id} value={section.id}>
                          {section.subject} - Class {section.class}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs text-purple-600">
                      {selectedParents.length} parents
                    </span>
                  </div>
                </div>
              )}

              <div className="divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-4 py-3 animate-pulse">
                      <div className="h-12 bg-gray-100 rounded" />
                    </div>
                  ))
                ) : filteredConversations.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    <MessageSquare size={32} className="mx-auto text-gray-300 mb-2" />
                    <p>No conversations yet</p>
                  </div>
                ) : (
                  filteredConversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv)}
                      className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedConversation?.id === conv.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{conv.parent_name}</p>
                          <p className="text-xs text-gray-500">{conv.student_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-400">{formatDate(conv.last_message)}</p>
                          {conv.unread > 0 && (
                            <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                              {conv.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Message Area */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden h-[500px] flex flex-col">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">
                      {isBulkMode ? 'Bulk Message to Parents' : selectedConversation?.parent_name || 'Select a conversation'}
                    </p>
                    {!isBulkMode && selectedConversation && (
                      <p className="text-xs text-gray-500">
                        {selectedConversation.student_name} • {selectedConversation.class}
                      </p>
                    )}
                    {isBulkMode && (
                      <p className="text-xs text-gray-500">
                        Sending to {selectedParents.length} parents
                      </p>
                    )}
                  </div>
                  {!isBulkMode && selectedConversation && (
                    <div className="flex gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Phone size={16} className="text-gray-500" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Mail size={16} className="text-gray-500" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {!selectedConversation && !isBulkMode ? (
                  <div className="text-center py-12 text-gray-500">
                    <MessageSquare size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>Select a conversation to start messaging</p>
                  </div>
                ) : isBulkMode ? (
                  <div className="text-center py-8 text-gray-500">
                    <Users size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>Bulk message mode active</p>
                    <p className="text-sm">Your message will be sent to all selected parents</p>
                  </div>
                ) : (
                  selectedConversation?.messages?.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === 'teacher' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] p-3 rounded-lg ${
                        msg.sender === 'teacher'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-gray-100 text-gray-900 rounded-bl-none'
                      }`}>
                        <p className="text-sm">{msg.content}</p>
                        <p className={`text-xs mt-1 ${msg.sender === 'teacher' ? 'text-blue-200' : 'text-gray-400'}`}>
                          {formatDate(msg.time)}
                          {msg.sender === 'teacher' && <CheckCheck size={12} className="inline ml-1" />}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message Input */}
              <div className="border-t border-gray-100 p-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      isBulkMode ? 'Type your message to all parents...' :
                      selectedConversation ? 'Type your message...' : 'Select a conversation to start'
                    }
                    disabled={!selectedConversation && !isBulkMode}
                    className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={sending || (!selectedConversation && !isBulkMode) || !message.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Send size={18} />
                    {sending ? 'Sending...' : 'Send'}
                  </button>
                </div>
                <div className="flex gap-4 mt-2 text-xs text-gray-400">
                  <span>Press Enter to send</span>
                  <span>•</span>
                  <span>SMS/Email will be sent to parent's preferred contact</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}