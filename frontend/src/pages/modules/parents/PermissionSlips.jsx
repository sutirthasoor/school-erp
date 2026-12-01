import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, FileText, CheckCircle,
  XCircle, Clock, Download,
  Signature, AlertCircle, Eye
} from 'lucide-react';
import { formatDate } from '../../../utils/helpers';

export default function PermissionSlips() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);

  useEffect(() => {
    fetchPermissions();
  }, [childId]);

  const fetchPermissions = async () => {
    try {
      const response = await api.get(`/parents/children/${childId}/permissions`);
      setChild(response.data.child);
      setPermissions(response.data.permissions || []);
    } catch (error) {
      console.error('Error fetching permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async (permissionId, action) => {
    setSigning(true);
    try {
      await api.post(`/parents/children/${childId}/permissions/${permissionId}/sign`, { action });
      alert(`Permission ${action}ed successfully!`);
      fetchPermissions();
    } catch (error) {
      console.error('Error signing permission:', error);
      alert('Failed to sign permission');
    } finally {
      setSigning(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'signed': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'signed': return <CheckCircle size={16} className="text-green-500" />;
      case 'pending': return <Clock size={16} className="text-yellow-500" />;
      case 'rejected': return <XCircle size={16} className="text-red-500" />;
      default: return null;
    }
  };

  return (
    <AppLayout title="Permission Slips">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Back Button */}
        <Link to="/parent/children" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ChevronLeft size={16} />
          Back to Children
        </Link>

        {loading ? (
          <div className="space-y-4">
            <div className="h-20 bg-gray-100 rounded-xl animate-pulse" />
            <div className="h-64 bg-gray-100 rounded-xl animate-pulse" />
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
                  <h2 className="text-xl font-bold text-gray-900">{child.name}'s Permissions</h2>
                  <p className="text-sm text-gray-500">Field trip and medical consent forms</p>
                </div>
              </div>
            </div>

            {/* Permissions List */}
            <div className="space-y-4">
              {permissions.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-500">
                  <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                  <p>No permission requests</p>
                  <p className="text-sm">Check back later for field trips and events</p>
                </div>
              ) : (
                permissions.map((permission) => (
                  <div key={permission.id} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-semibold text-gray-900">{permission.title}</h3>
                          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(permission.status)}`}>
                            {getStatusIcon(permission.status)}
                            {permission.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-2">{permission.description}</p>
                        <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                          <span>📅 {formatDate(permission.date)}</span>
                          {permission.location && <span>📍 {permission.location}</span>}
                          {permission.due_date && (
                            <span className="text-amber-600">⏰ Sign by: {formatDate(permission.due_date)}</span>
                          )}
                        </div>
                        {permission.attachments?.length > 0 && (
                          <div className="mt-3 flex gap-2">
                            {permission.attachments.map((file, index) => (
                              <button key={index} className="flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-lg text-xs text-gray-600 hover:bg-gray-200 transition-colors">
                                <FileText size={12} />
                                {file}
                                <Download size={12} />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        {permission.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleSign(permission.id, 'approve')}
                              disabled={signing}
                              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                              <Signature size={16} />
                              Approve
                            </button>
                            <button
                              onClick={() => handleSign(permission.id, 'reject')}
                              disabled={signing}
                              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                              <XCircle size={16} />
                              Decline
                            </button>
                          </>
                        )}
                        {permission.status === 'signed' && (
                          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                            <Eye size={16} />
                            View Signed Copy
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Medical Consent Section */}
                    {permission.type === 'medical' && permission.status === 'pending' && (
                      <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-100">
                        <div className="flex items-start gap-3">
                          <AlertCircle size={18} className="text-yellow-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-yellow-700">Medical Consent Required</p>
                            <p className="text-xs text-yellow-600 mt-1">
                              This is a medical consent form. Please review the details carefully before signing.
                              {permission.medical_conditions && (
                                <span className="block mt-1">
                                  <strong>Medical conditions to note:</strong> {permission.medical_conditions}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <FileText size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Child not found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}