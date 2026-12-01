import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, User, Mail, Phone, Calendar,
  BookOpen, MapPin, Edit, Trash2,
  Award, Clock, Users, GraduationCap
} from 'lucide-react';
import { formatDate } from '../../../../utils/helpers';

export default function TeacherDetails() {
  const { id } = useParams();
  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeacher();
  }, [id]);

  const fetchTeacher = async () => {
    try {
      const response = await api.get(`/admin/teachers/${id}`);
      setTeacher(response.data.data);
    } catch (error) {
      console.error('Error fetching teacher:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this teacher?')) {
      try {
        await api.delete(`/admin/teachers/${id}`);
        window.location.href = '/admin/teachers';
      } catch (error) {
        console.error('Error deleting teacher:', error);
      }
    }
  };

  const InfoItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
      <Icon size={18} className="text-gray-400 mt-0.5" />
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-medium text-gray-900">{value || '—'}</p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <AppLayout title="Teacher Details">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (!teacher) {
    return (
      <AppLayout title="Teacher Details">
        <div className="p-6 text-center text-gray-500">
          <User size={48} className="mx-auto text-gray-300 mb-3" />
          <p>Teacher not found</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Teacher Details">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/admin/teachers">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">Teacher Details</h2>
            <p className="text-gray-500">{teacher.teacher_id}</p>
          </div>
          <div className="flex gap-2">
            <Link to={`/admin/teachers/edit/${teacher.id}`}>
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
            <div>
              <h3 className="text-2xl font-bold">{teacher.name}</h3>
              <p className="text-blue-100">{teacher.designation}</p>
              <p className="text-blue-200 text-sm">{teacher.teacher_id}</p>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <InfoItem icon={Mail} label="Email" value={teacher.email} />
          <InfoItem icon={Phone} label="Phone" value={teacher.phone} />
          <InfoItem icon={Calendar} label="Date of Birth" value={formatDate(teacher.dob)} />
          <InfoItem icon={Calendar} label="Date of Joining" value={formatDate(teacher.doj)} />
          <InfoItem icon={BookOpen} label="Qualification" value={teacher.qualification} />
          <InfoItem icon={BookOpen} label="Subject" value={teacher.subject} />
          <InfoItem icon={Award} label="Designation" value={teacher.designation} />
          <InfoItem icon={GraduationCap} label="School Section" value={teacher.school_section} />
          <InfoItem icon={Users} label="Class Alloted" value={teacher.class_alloted || 'Not assigned'} />
          <InfoItem icon={Clock} label="Experience" value={teacher.years_in_school ? `${teacher.years_in_school} years` : 'New'} />
        </div>

        {/* Address */}
        {teacher.address && (
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-gray-400 mt-0.5" />
              <div>
                <p className="text-xs text-gray-500">Address</p>
                <p className="text-sm text-gray-900">{teacher.address}</p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Link to={`/admin/teachers/allocate/${teacher.id}`}>
            <button className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
              Allocate Class
            </button>
          </Link>
          <Link to={`/admin/teachers/schedule/${teacher.id}`}>
            <button className="w-full p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
              View Schedule
            </button>
          </Link>
          <Link to={`/admin/teachers/leave/${teacher.id}`}>
            <button className="w-full p-3 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
              Leave History
            </button>
          </Link>
          <Link to={`/admin/teachers/performance/${teacher.id}`}>
            <button className="w-full p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium">
              Performance
            </button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}