import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye,
  Filter, Download, Calendar,
  CheckCircle, XCircle, Clock,
  User, MapPin, ArrowLeft
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { formatDate, formatDateTime } from '../../../../utils/helpers';

export default function FacilityBookings() {
  const { facilityId } = useParams();
  const [bookings, setBookings] = useState([]);
  const [facility, setFacility] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    facility_id: facilityId || '',
    booked_by: '',
    booking_date: '',
    start_time: '',
    end_time: '',
    purpose: '',
    status: 'Pending'
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [facilityId]);

  const fetchData = async () => {
    try {
      if (facilityId) {
        const [facilityRes, bookingsRes] = await Promise.all([
          api.get(`/office/facilities/${facilityId}`),
          api.get(`/office/facilities/${facilityId}/bookings`)
        ]);
        setFacility(facilityRes.data.data);
        setBookings(bookingsRes.data.data || []);
      } else {
        const response = await api.get('/office/facilities/bookings');
        setBookings(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/office/facilities/bookings', formData);
      alert('Booking created successfully!');
      setShowAddModal(false);
      setFormData({
        facility_id: facilityId || '',
        booked_by: '',
        booking_date: '',
        start_time: '',
        end_time: '',
        purpose: '',
        status: 'Pending'
      });
      fetchData();
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Failed to create booking. Please check availability.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/office/facilities/bookings/${id}/status`, { status });
      fetchData();
    } catch (error) {
      console.error('Error updating booking:', error);
      alert('Failed to update booking status.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      try {
        await api.delete(`/office/facilities/bookings/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting booking:', error);
        alert('Failed to delete booking.');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Approved': return 'bg-green-100 text-green-700';
      case 'Pending': return 'bg-yellow-100 text-yellow-700';
      case 'Rejected': return 'bg-red-100 text-red-700';
      case 'Completed': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Approved': return <CheckCircle size={14} className="text-green-500" />;
      case 'Pending': return <Clock size={14} className="text-yellow-500" />;
      case 'Rejected': return <XCircle size={14} className="text-red-500" />;
      case 'Completed': return <CheckCircle size={14} className="text-blue-500" />;
      default: return null;
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.booked_by?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.purpose?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <AppLayout title={facility ? `${facility.facility_name} - Bookings` : 'Facility Bookings'}>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            {facilityId && (
              <Link to="/office/facilities">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ArrowLeft size={20} />
                </button>
              </Link>
            )}
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {facility ? `${facility.facility_name} Bookings` : 'Facility Bookings'}
              </h2>
              <p className="text-gray-500">Manage facility bookings and schedules</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={16} />
              New Booking
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {/* Facility Info (if specific facility) */}
        {facility && (
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-6">
            <div className="flex flex-wrap gap-4">
              <div>
                <p className="text-sm text-blue-700">Type</p>
                <p className="font-medium text-blue-900">{facility.type}</p>
              </div>
              {facility.location && (
                <div>
                  <p className="text-sm text-blue-700">Location</p>
                  <p className="font-medium text-blue-900">{facility.location}</p>
                </div>
              )}
              {facility.capacity && (
                <div>
                  <p className="text-sm text-blue-700">Capacity</p>
                  <p className="font-medium text-blue-900">{facility.capacity}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-blue-700">Status</p>
                <p className={`font-medium ${getStatusColor(facility.status)}`}>{facility.status}</p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          >
            <option value="all">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Bookings Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Facility</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booked By</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Purpose</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={7} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                      No bookings found
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{booking.facility_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{booking.booked_by}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(booking.booking_date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{booking.start_time} - {booking.end_time}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-[150px] truncate">{booking.purpose}</td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(booking.status)}`}>
                          {getStatusIcon(booking.status)}
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {booking.status === 'Pending' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'Approved')}
                                className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                                title="Approve"
                              >
                                <CheckCircle size={16} />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'Rejected')}
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Reject"
                              >
                                <XCircle size={16} />
                              </button>
                            </>
                          )}
                          {booking.status === 'Approved' && (
                            <button
                              onClick={() => handleUpdateStatus(booking.id, 'Completed')}
                              className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Mark Completed"
                            >
                              <CheckCircle size={16} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(booking.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Booking Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">New Booking</h3>
                  <p className="text-sm text-gray-500">Create a facility booking</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <XCircle size={20} className="text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Facility *</label>
                  <select
                    name="facility_id"
                    required
                    value={formData.facility_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
                  >
                    <option value="">Select Facility</option>
                    {facilities?.map((f) => (
                      <option key={f.id} value={f.id}>{f.facility_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Booked By *</label>
                  <input
                    type="text"
                    name="booked_by"
                    required
                    value={formData.booked_by}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    placeholder="Name of person booking"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Booking Date *</label>
                  <input
                    type="date"
                    name="booking_date"
                    required
                    value={formData.booking_date}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                    <input
                      type="time"
                      name="start_time"
                      required
                      value={formData.start_time}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                    <input
                      type="time"
                      name="end_time"
                      required
                      value={formData.end_time}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                  <textarea
                    name="purpose"
                    rows="2"
                    value={formData.purpose}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
                    placeholder="Purpose of booking..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    <Save size={16} />
                    {submitting ? 'Creating...' : 'Create Booking'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}