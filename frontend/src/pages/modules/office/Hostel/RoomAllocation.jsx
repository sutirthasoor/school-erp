import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, Search, Plus, Edit, Trash2, Eye,
  Bed, Users, CheckCircle, XCircle,
  User, Calendar, Clock, Filter,
  Download, AlertCircle
} from 'lucide-react';
import { formatDate } from '../../../../utils/helpers';

export default function RoomAllocation() {
  const { hostelId } = useParams();
  const [hostel, setHostel] = useState(null);
  const [allocations, setAllocations] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    hostel_id: hostelId || '',
    student_id: '',
    room_number: '',
    allocated_date: new Date().toISOString().split('T')[0],
    status: 'Active',
    remarks: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [hostelId]);

  const fetchData = async () => {
    try {
      if (hostelId) {
        const [hostelRes, allocRes, studentsRes] = await Promise.all([
          api.get(`/office/hostels/${hostelId}`),
          api.get(`/office/hostels/${hostelId}/allocations`),
          api.get('/office/hostels/available-students')
        ]);
        setHostel(hostelRes.data.data);
        setAllocations(allocRes.data.data || []);
        setStudents(studentsRes.data.data || []);
      } else {
        const [allocRes, studentsRes] = await Promise.all([
          api.get('/office/hostels/allocations'),
          api.get('/office/hostels/available-students')
        ]);
        setAllocations(allocRes.data.data || []);
        setStudents(studentsRes.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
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
      await api.post('/office/hostels/allocations', formData);
      alert('Room allocated successfully!');
      setShowAddModal(false);
      setFormData({
        hostel_id: hostelId || '',
        student_id: '',
        room_number: '',
        allocated_date: new Date().toISOString().split('T')[0],
        status: 'Active',
        remarks: ''
      });
      fetchData();
    } catch (error) {
      console.error('Error allocating room:', error);
      alert('Failed to allocate room. Please check availability.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVacateRoom = async (id) => {
    if (window.confirm('Are you sure you want to vacate this room?')) {
      try {
        await api.patch(`/office/hostels/allocations/${id}/vacate`);
        fetchData();
      } catch (error) {
        console.error('Error vacating room:', error);
        alert('Failed to vacate room.');
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this allocation record?')) {
      try {
        await api.delete(`/office/hostels/allocations/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error deleting allocation:', error);
        alert('Failed to delete allocation.');
      }
    }
  };

  const filteredAllocations = allocations.filter(alloc => {
    const matchesSearch = alloc.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alloc.room_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         alloc.hostel_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const activeAllocations = allocations.filter(a => a.status === 'Active');
  const vacatedAllocations = allocations.filter(a => a.status === 'Vacated');

  return (
    <AppLayout title={hostel ? `${hostel.hostel_name} - Room Allocation` : 'Room Allocation'}>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            {hostelId && (
              <Link to="/office/hostel">
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <ArrowLeft size={20} />
                </button>
              </Link>
            )}
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {hostel ? `${hostel.hostel_name} - Room Allocation` : 'Room Allocation'}
              </h2>
              <p className="text-gray-500">Allocate and manage hostel rooms</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus size={16} />
              Allocate Room
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {/* Hostel Info */}
        {hostel && (
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-200 mb-6">
            <div className="flex flex-wrap gap-6">
              <div>
                <p className="text-sm text-purple-700">Total Rooms</p>
                <p className="font-medium text-purple-900">{hostel.total_rooms}</p>
              </div>
              <div>
                <p className="text-sm text-purple-700">Available Rooms</p>
                <p className="font-medium text-green-700">{hostel.available_rooms}</p>
              </div>
              <div>
                <p className="text-sm text-purple-700">Occupied Rooms</p>
                <p className="font-medium text-blue-700">{hostel.total_rooms - hostel.available_rooms}</p>
              </div>
              <div>
                <p className="text-sm text-purple-700">Occupancy Rate</p>
                <p className="font-medium text-purple-900">
                  {hostel.total_rooms > 0 ? ((hostel.total_rooms - hostel.available_rooms) / hostel.total_rooms * 100).toFixed(1) : 0}%
                </p>
              </div>
              {hostel.warden_name && (
                <div>
                  <p className="text-sm text-purple-700">Warden</p>
                  <p className="font-medium text-purple-900">{hostel.warden_name}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500">Total Allocations</p>
            <p className="text-2xl font-bold text-gray-900">{allocations.length}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <p className="text-sm text-green-700">Active</p>
            <p className="text-2xl font-bold text-green-700">{activeAllocations.length}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <p className="text-sm text-gray-500">Vacated</p>
            <p className="text-2xl font-bold text-gray-600">{vacatedAllocations.length}</p>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by student, room, or hostel..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
              />
            </div>
          </div>
        </div>

        {/* Allocations Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hostel</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Allocated Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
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
                ) : filteredAllocations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      <Bed size={32} className="mx-auto text-gray-300 mb-2" />
                      <p>No allocations found</p>
                    </td>
                  </tr>
                ) : (
                  filteredAllocations.map((alloc) => (
                    <tr key={alloc.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <User size={14} className="text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{alloc.student_name}</p>
                            <p className="text-xs text-gray-500">Class {alloc.class} • Roll: {alloc.roll_no}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{alloc.hostel_name}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">Room {alloc.room_number}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(alloc.allocated_date)}</td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                          alloc.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {alloc.status === 'Active' ? <CheckCircle size={14} className="text-green-500" /> : <XCircle size={14} className="text-gray-400" />}
                          {alloc.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          {alloc.status === 'Active' && (
                            <button
                              onClick={() => handleVacateRoom(alloc.id)}
                              className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Vacate Room"
                            >
                              <Clock size={16} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(alloc.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Record"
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

        {/* Add Allocation Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Allocate Room</h3>
                  <p className="text-sm text-gray-500">Assign a room to a student</p>
                </div>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <XCircle size={20} className="text-gray-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {!hostelId && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Hostel *</label>
                    <select
                      name="hostel_id"
                      required
                      value={formData.hostel_id}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-green-500 outline-none"
                    >
                      <option value="">Select Hostel</option>
                      {hostels?.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.hostel_name} ({h.available_rooms} rooms available)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
                  <select
                    name="student_id"
                    required
                    value={formData.student_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-green-500 outline-none"
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student.id} value={student.id}>
                        {student.name} - Class {student.class} (Roll: {student.roll_no})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Room Number *</label>
                  <input
                    type="text"
                    name="room_number"
                    required
                    value={formData.room_number}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                    placeholder="e.g., 101, A-01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Allocated Date</label>
                  <input
                    type="date"
                    name="allocated_date"
                    value={formData.allocated_date}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                  <textarea
                    name="remarks"
                    rows="2"
                    value={formData.remarks}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                    placeholder="Optional remarks..."
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    <Save size={16} />
                    {submitting ? 'Allocating...' : 'Allocate Room'}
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