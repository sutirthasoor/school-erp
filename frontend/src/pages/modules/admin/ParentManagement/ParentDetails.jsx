import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, User, Mail, Phone, Calendar,
  MapPin, Edit, Trash2, Users,
  IndianRupee, Briefcase, Award,
  MessageSquare, Clock, CheckCircle
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function ParentDetails() {
  const { id } = useParams();
  const [parent, setParent] = useState(null);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchParent();
  }, [id]);

  const fetchParent = async () => {
    try {
      const response = await api.get(`/admin/parents/${id}`);
      setParent(response.data.parent);
      setChildren(response.data.children || []);
    } catch (error) {
      console.error('Error fetching parent:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this parent?')) {
      try {
        await api.delete(`/admin/parents/${id}`);
        window.location.href = '/admin/parents';
      } catch (error) {
        console.error('Error deleting parent:', error);
        alert('Failed to delete parent. They may have linked students.');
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

  const ChildCard = ({ child }) => (
    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
        <span className="text-sm font-bold text-blue-600">
          {child.name?.charAt(0) || 'S'}
        </span>
      </div>
      <div className="flex-1">
        <p className="font-medium text-gray-900">{child.name}</p>
        <p className="text-sm text-gray-500">Class {child.class} • Roll: {child.roll_no}</p>
      </div>
      <Link to={`/admin/students/${child.id}`}>
        <button className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
          View Profile
        </button>
      </Link>
    </div>
  );

  if (loading) {
    return (
      <AppLayout title="Parent Details">
        <div className="p-6 max-w-4xl mx-auto">
          <div className="h-96 bg-gray-100 rounded-xl animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (!parent) {
    return (
      <AppLayout title="Parent Details">
        <div className="p-6 text-center text-gray-500">
          <User size={48} className="mx-auto text-gray-300 mb-3" />
          <p>Parent not found</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Parent Details">
      <div className="p-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Link to="/admin/parents">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">Parent Details</h2>
            <p className="text-gray-500">{parent.parent_id}</p>
          </div>
          <div className="flex gap-2">
            <Link to={`/admin/parents/edit/${parent.id}`}>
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
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center">
              <User size={40} className="text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold">{parent.name}</h3>
              <p className="text-purple-100">{parent.occupation || 'Parent/Guardian'}</p>
              <p className="text-purple-200 text-sm">{parent.parent_id}</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Children</p>
            <p className="text-2xl font-bold text-gray-900">{children.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Working Status</p>
            <p className={`text-2xl font-bold ${parent.working_status === 'working' ? 'text-green-600' : 'text-gray-600'}`}>
              {parent.working_status || 'N/A'}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">Annual Income</p>
            <p className="text-2xl font-bold text-amber-600">
              {parent.annual_income ? formatCurrency(parent.annual_income) : 'N/A'}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
            <p className="text-sm text-gray-500">PTM Attendance</p>
            <p className="text-2xl font-bold text-blue-600">{parent.ptm_attendance || 0}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <InfoItem icon={Mail} label="Email" value={parent.email} />
          <InfoItem icon={Phone} label="Phone" value={parent.phone} />
          <InfoItem icon={Calendar} label="Date of Birth" value={formatDate(parent.dob)} />
          <InfoItem icon={Briefcase} label="Occupation" value={parent.occupation} />
          <InfoItem icon={Award} label="Qualification" value={parent.qualification} />
          <InfoItem icon={IndianRupee} label="Annual Income" value={parent.annual_income ? formatCurrency(parent.annual_income) : '—'} />
          <InfoItem icon={MapPin} label="Address" value={parent.address} />
          <InfoItem icon={Clock} label="PTM Attendance" value={`${parent.ptm_attendance || 0} meetings attended`} />
        </div>

        {/* Children Section */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-blue-500" />
              <h3 className="font-semibold text-gray-900">Children ({children.length})</h3>
            </div>
            <Link to="/admin/students/add">
              <button className="text-sm text-blue-600 hover:text-blue-700">+ Add Student</button>
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {children.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users size={32} className="mx-auto text-gray-300 mb-2" />
                <p>No children linked to this parent</p>
              </div>
            ) : (
              children.map(child => <ChildCard key={child.id} child={child} />)
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Link to={`/admin/parents/communication/${parent.id}`}>
            <button className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
              <MessageSquare size={16} className="inline mr-2" />
              Send Message
            </button>
          </Link>
          <Link to={`/admin/parents/ptm/${parent.id}`}>
            <button className="w-full p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
              <Calendar size={16} className="inline mr-2" />
              PTM History
            </button>
          </Link>
          <Link to={`/admin/parents/fees/${parent.id}`}>
            <button className="w-full p-3 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
              <IndianRupee size={16} className="inline mr-2" />
              Fee Details
            </button>
          </Link>
          <Link to={`/admin/parents/children/${parent.id}`}>
            <button className="w-full p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium">
              <Users size={16} className="inline mr-2" />
              View All Children
            </button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}