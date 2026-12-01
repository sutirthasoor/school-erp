import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  Save, Download, Upload, Search, 
  FileSpreadsheet, Calculator, RefreshCw,
  CheckCircle, AlertCircle
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function GradeEntry() {
  const [sections, setSections] = useState([]);
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedExam, setSelectedExam] = useState('');
  const [exams, setExams] = useState([]);
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sectionsRes, examsRes] = await Promise.all([
        api.get('/teachers/sections'),
        api.get('/teachers/exams')
      ]);
      setSections(sectionsRes.data.data || []);
      setExams(examsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    if (!selectedSection) return;
    try {
      const response = await api.get(`/teachers/sections/${selectedSection}/students`);
      const studentList = response.data.data || [];
      setStudents(studentList);
      
      // Initialize grades
      const initialGrades = {};
      studentList.forEach(student => {
        initialGrades[student.id] = { marks: '', grade: '', remarks: '' };
      });
      setGrades(initialGrades);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  useEffect(() => {
    if (selectedSection) {
      fetchStudents();
    }
  }, [selectedSection]);

  const handleGradeChange = (studentId, field, value) => {
    setGrades(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value
      }
    }));
  };

  const calculateGrade = (marks) => {
    const numMarks = parseFloat(marks);
    if (isNaN(numMarks)) return '';
    if (numMarks >= 90) return 'A+';
    if (numMarks >= 80) return 'A';
    if (numMarks >= 70) return 'B+';
    if (numMarks >= 60) return 'B';
    if (numMarks >= 50) return 'C+';
    if (numMarks >= 40) return 'C';
    return 'D';
  };

  const handleAutoGrade = (studentId) => {
    const marks = grades[studentId]?.marks;
    if (marks) {
      const grade = calculateGrade(marks);
      handleGradeChange(studentId, 'grade', grade);
    }
  };

  const handleBulkGrade = () => {
    Object.keys(grades).forEach(studentId => {
      const marks = grades[studentId]?.marks;
      if (marks) {
        const grade = calculateGrade(marks);
        handleGradeChange(studentId, 'grade', grade);
      }
    });
  };

  const handleSaveGrades = async () => {
    if (!selectedExam) {
      alert('Please select an exam');
      return;
    }
    
    setSaving(true);
    try {
      const payload = {
        exam_id: selectedExam,
        grades: Object.entries(grades).map(([studentId, data]) => ({
          student_id: studentId,
          marks_obtained: parseFloat(data.marks) || 0,
          grade: data.grade || '',
          remarks: data.remarks || ''
        }))
      };
      await api.post('/teachers/grades', payload);
      alert('Grades saved successfully!');
    } catch (error) {
      console.error('Error saving grades:', error);
      alert('Failed to save grades');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    alert('Export to Excel/PDF functionality');
  };

  const filteredStudents = students.filter(student =>
    student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.roll_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout title="Grade Entry">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Grade Entry</h2>
            <p className="text-gray-500">Enter and calculate student grades</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleBulkGrade}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              <Calculator size={18} />
              Auto-calculate Grades
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download size={18} />
              Export
            </button>
            <button
              onClick={handleSaveGrades}
              disabled={saving || !selectedExam}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? 'Saving...' : 'Save Grades'}
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none min-w-[150px]"
          >
            <option value="">Select Section</option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.subject} - Class {section.class}
              </option>
            ))}
          </select>
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none min-w-[150px]"
          >
            <option value="">Select Exam</option>
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.exam_name} - {exam.subject}
              </option>
            ))}
          </select>
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Grade Entry Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll No</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Marks</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remarks</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={6} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      {selectedSection ? 'No students found' : 'Select a section to begin'}
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-mono text-gray-600">{student.roll_no}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{student.name}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={grades[student.id]?.marks || ''}
                          onChange={(e) => handleGradeChange(student.id, 'marks', e.target.value)}
                          onBlur={() => handleAutoGrade(student.id)}
                          className="w-20 px-3 py-1.5 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                          placeholder="-"
                          disabled={!selectedExam}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={grades[student.id]?.grade || ''}
                          onChange={(e) => handleGradeChange(student.id, 'grade', e.target.value)}
                          className="w-16 px-3 py-1.5 rounded-lg border border-gray-200 focus:border-blue-500 outline-none uppercase"
                          placeholder="-"
                          disabled={!selectedExam}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          value={grades[student.id]?.remarks || ''}
                          onChange={(e) => handleGradeChange(student.id, 'remarks', e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                          placeholder="Optional remarks"
                          disabled={!selectedExam}
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {grades[student.id]?.marks && (
                          <button
                            onClick={() => handleAutoGrade(student.id)}
                            className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Auto-calculate grade"
                          >
                            <RefreshCw size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bulk Actions Info */}
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100 flex items-center gap-3">
          <AlertCircle size={18} className="text-blue-500" />
          <p className="text-sm text-blue-700">
            <strong>Tip:</strong> Enter marks and click the refresh icon to auto-calculate grades. 
            Use the "Auto-calculate Grades" button for all students at once.
          </p>
        </div>
      </div>
    </AppLayout>
  );
}