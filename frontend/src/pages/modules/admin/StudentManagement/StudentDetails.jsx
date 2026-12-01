import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, User, Mail, Phone, Calendar,
  MapPin, Edit, Trash2, GraduationCap,
  Users, Award, BookOpen, IndianRupee,
  CheckCircle, AlertCircle, Download
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function StudentDetails() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const fetchStudent = async () => {
    try {
      const response = await api.get(`/admin/students/${id}`);
      setStudent(response.data.data);
    } catch (error) {
      console.error('Error fetching student:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await api.delete(`/admin/students/${id}`);
        window.location.href = '/admin/students';
      } catch (error) {
        console.error('Error deleting student:', error);
      }
    }
  };

  const InfoItem = ({ icon: Icon, label, value, color = 'text-gray-900' }) => (
    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
      <Icon size={18} className="text-gray-400 mt-0.5" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-sm font-medium ${color}`}>{value || '—'}</p>
      </div>
    </div>
  );

  const StatCard = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <AppLayout title="Student Details">
        <div className="p-6 max-w-7xl mx-auto">
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (!student) {
    return (
      <AppLayout title="Student Details">
        <div className="p-6 text-center text-gray-500">
          <User size={48} className="mx-auto text-gray-300 mb-3" />
          <p>Student not found</p>
        </div>
      </AppLayout>
    );
  }

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'academics', label: 'Academics' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'fees', label: 'Fees' },
    { id: 'conduct', label: 'Conduct' }
  ];

  return (
    <AppLayout title="Student Details">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to="/admin/students">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">Student Details</h2>
            <p className="text-gray-500">{student.student_id}</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={16} />
              Download Report
            </button>
            <Link to={`/admin/students/edit/${student.id}`}>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Edit size={16} />
                Edit
              </button>
            </Link>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </div>
        </div>

        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
              <User size={40} className="text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold">{student.name}</h3>
              <div className="flex flex-wrap gap-4 text-blue-100">
                <span>Class {student.class}</span>
                <span>•</span>
                <span>Roll: {student.roll_no}</span>
                <span>•</span>
                <span>ID: {student.student_id}</span>
              </div>
            </div>
            <div className="text-right">
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                student.academic_performance === 'Excellent' ? 'bg-green-400 text-white' :
                student.academic_performance === 'Good' ? 'bg-blue-400 text-white' :
                student.academic_performance === 'Average' ? 'bg-yellow-400 text-white' :
                'bg-red-400 text-white'
              }`}>
                {student.academic_performance || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            label="Attendance" 
            value={`${student.attendance || 0}%`} 
            icon={CheckCircle} 
            color="bg-green-500"
          />
          <StatCard 
            label="Grade" 
            value={student.grade || 'N/A'} 
            icon={Award} 
            color="bg-purple-500"
          />
          <StatCard 
            label="Class Rank" 
            value={student.rank || 'N/A'} 
            icon={Users} 
            color="bg-blue-500"
          />
          <StatCard 
            label="Fees Status" 
            value={student.fee_status || 'N/A'} 
            icon={IndianRupee} 
            color="bg-amber-500"
          />
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <div className="flex gap-4">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem icon={Mail} label="Email" value={student.email} />
              <InfoItem icon={Phone} label="Phone" value={student.phone} />
              <InfoItem icon={Calendar} label="Date of Birth" value={formatDate(student.dob)} />
              <InfoItem icon={GraduationCap} label="Class" value={student.class} />
              <InfoItem icon={GraduationCap} label="Roll No" value={student.roll_no} />
              <InfoItem icon={Users} label="Parent" value={student.parent_name} />
              <InfoItem icon={Phone} label="Parent Phone" value={student.parent_phone} />
              <InfoItem icon={Mail} label="Parent Email" value={student.parent_email} />
              <InfoItem icon={BookOpen} label="Blood Group" value={student.blood_group || 'N/A'} />
              <InfoItem icon={AlertCircle} label="Medical Conditions" value={student.medical_conditions || 'None'} />
              <InfoItem icon={Calendar} label="Year of Admission" value={student.years_of_admission} />
              <InfoItem icon={MapPin} label="Address" value={student.address} />
            </div>
          )}

          {activeTab === 'academics' && (
            <div>
              <div className="mb-4">
                <h4 className="font-semibold text-gray-900">Academic Performance</h4>
                <p className="text-sm text-gray-500">Subject-wise marks and grades</p>
              </div>
              <div className="space-y-4">
                {student.subjects?.map((subject, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">{subject.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">{subject.marks}/{subject.total}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          subject.grade === 'A' ? 'bg-green-100 text-green-700' :
                          subject.grade === 'B' ? 'bg-blue-100 text-blue-700' :
                          subject.grade === 'C' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {subject.grade}
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          subject.percentage >= 80 ? 'bg-green-500' :
                          subject.percentage >= 60 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(subject.percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                {(!student.subjects || student.subjects.length === 0) && (
                  <p className="text-center text-gray-500 py-8">No academic data available</p>
                )}
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{student.attendance?.present || 0}</p>
                  <p className="text-xs text-green-700">Present</p>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg">
                  <p className="text-2xl font-bold text-red-600">{student.attendance?.absent || 0}</p>
                  <p className="text-xs text-red-700">Absent</p>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">{student.attendance?.late || 0}</p>
                  <p className="text-xs text-yellow-700">Late</p>
                </div>
              </div>
              <div className="text-center text-sm text-gray-500">
                Total: {student.attendance?.total || 0} days | 
                Attendance Rate: {student.attendance?.percentage || 0}%
              </div>
            </div>
          )}

          {activeTab === 'fees' && (
            <div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(student.fees?.total || 0)}</p>
                  <p className="text-xs text-gray-500">Total Fees</p>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(student.fees?.paid || 0)}</p>
                  <p className="text-xs text-green-700">Paid</p>
                </div>
                <div className={`text-center p-3 ${student.fees?.pending > 0 ? 'bg-red-50' : 'bg-gray-50'} rounded-lg`}>
                  <p className={`text-2xl font-bold ${student.fees?.pending > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                    {formatCurrency(student.fees?.pending || 0)}
                  </p>
                  <p className={`text-xs ${student.fees?.pending > 0 ? 'text-red-700' : 'text-gray-500'}`}>
                    {student.fees?.pending > 0 ? 'Pending' : 'All Paid'}
                  </p>
                </div>
              </div>
              {student.fees?.pending > 0 && (
                <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                  <p className="text-sm text-red-700">
                    <AlertCircle size={16} className="inline mr-1" />
                    Pending fees of {formatCurrency(student.fees.pending)}. Due date: {formatDate(student.fees.due_date)}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'conduct' && (
            <div>
              <div className="mb-4">
                <h4 className="font-semibold text-gray-900">Conduct Report</h4>
                <p className="text-sm text-gray-500">Behavior and conduct records</p>
              </div>
              <div className="space-y-3">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">{student.conduct_report || 'No conduct issues reported'}</p>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Extracurricular Performance</h5>
                  <p className="text-sm text-gray-600">{student.extracurricular_performance || 'No extracurricular activities recorded'}</p>
                </div>
                <div>
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Physical Report</h5>
                  <p className="text-sm text-gray-600">{student.physical_report || 'No physical report available'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}