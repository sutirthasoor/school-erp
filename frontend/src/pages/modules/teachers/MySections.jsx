import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  BookOpen, Users, Search, Eye, 
  Mail, Phone, User, ChevronRight,
  GraduationCap, Calendar
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';
import { Link } from 'react-router-dom';

export default function MySections() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSection, setSelectedSection] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSections();
  }, []);

  const fetchSections = async () => {
    try {
      const response = await api.get('/teachers/sections');
      setSections(response.data.data);
    } catch (error) {
      console.error('Error fetching sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSectionStudents = async (sectionId) => {
    try {
      const response = await api.get(`/teachers/sections/${sectionId}/students`);
      const section = sections.find(s => s.id === sectionId);
      if (section) {
        setSelectedSection({
          ...section,
          students: response.data.data
        });
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleSectionClick = (section) => {
    if (selectedSection?.id === section.id) {
      setSelectedSection(null);
    } else {
      fetchSectionStudents(section.id);
    }
  };

  const filteredSections = sections.filter(section =>
    section.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    section.class?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const StudentCard = ({ student }) => (
    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
        <User size={18} className="text-blue-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900">{student.name}</p>
        <p className="text-xs text-gray-500">Roll: {student.roll_no}</p>
      </div>
      <div className="flex items-center gap-2">
        {student.email && (
          <a href={`mailto:${student.email}`} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <Mail size={14} className="text-gray-400" />
          </a>
        )}
        {student.phone && (
          <a href={`tel:${student.phone}`} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
            <Phone size={14} className="text-gray-400" />
          </a>
        )}
        <Link to={`/teacher/students/${student.id}`}>
          <button className="p-1.5 hover:bg-blue-50 rounded-lg transition-colors">
            <Eye size={14} className="text-blue-500" />
          </button>
        </Link>
      </div>
    </div>
  );

  return (
    <AppLayout title="My Sections">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">My Sections</h2>
          <p className="text-gray-500">Manage your classes and students</p>
        </div>

        <div className="relative mb-6">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by subject or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Sections List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <p className="text-sm font-medium text-gray-700">Your Classes</p>
              </div>
              <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-4 py-3 animate-pulse">
                      <div className="h-12 bg-gray-100 rounded" />
                    </div>
                  ))
                ) : filteredSections.length === 0 ? (
                  <div className="px-4 py-8 text-center text-gray-500 text-sm">
                    No sections assigned
                  </div>
                ) : (
                  filteredSections.map((section) => (
                    <div
                      key={section.id}
                      onClick={() => handleSectionClick(section)}
                      className={`px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedSection?.id === section.id ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{section.subject}</p>
                          <p className="text-xs text-gray-500">
                            Class {section.class} • {section.student_count || 0} students
                          </p>
                        </div>
                        <ChevronRight size={16} className={`text-gray-400 transition-transform ${
                          selectedSection?.id === section.id ? 'rotate-90' : ''
                        }`} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Students List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    {selectedSection ? `Students - ${selectedSection.subject}` : 'Select a section'}
                  </p>
                  {selectedSection && (
                    <p className="text-xs text-gray-500">
                      {selectedSection.students?.length || 0} students enrolled
                    </p>
                  )}
                </div>
                {selectedSection && (
                  <div className="flex gap-2">
                    <Link to={`/teacher/attendance?section=${selectedSection.id}`}>
                      <button className="px-3 py-1.5 text-xs bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        Mark Attendance
                      </button>
                    </Link>
                    <Link to={`/teacher/grade-entry?section=${selectedSection.id}`}>
                      <button className="px-3 py-1.5 text-xs bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                        Enter Grades
                      </button>
                    </Link>
                  </div>
                )}
              </div>
              <div className="divide-y divide-gray-100 max-h-[600px] overflow-y-auto">
                {!selectedSection ? (
                  <div className="px-4 py-12 text-center text-gray-500">
                    <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>Select a section from the left to view students</p>
                  </div>
                ) : selectedSection.students?.length === 0 ? (
                  <div className="px-4 py-12 text-center text-gray-500">
                    <Users size={48} className="mx-auto text-gray-300 mb-3" />
                    <p>No students enrolled in this section</p>
                  </div>
                ) : (
                  selectedSection.students.map((student) => (
                    <StudentCard key={student.id} student={student} />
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