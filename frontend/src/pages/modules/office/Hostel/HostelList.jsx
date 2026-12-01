import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye,
  Filter, Download, Bed, Users,
  MapPin, Phone, Calendar,
  CheckCircle, AlertCircle, Building2,
  TrendingUp, Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../../../utils/helpers';

export default function HostelList() {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedHostels, setSelectedHostels] = useState([]);

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      const response = await api.get('/office/hostels');
      setHostels(response.data.data || []);
    } catch (error) {
      console.error('Error fetching hostels:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this hostel? This will also remove all room allocations.')) {
      try {
        await api.delete(`/office/hostels/${id}`);
        fetchHostels();
      } catch (error) {
        console.error('Error deleting hostel:', error);
        alert('Failed to delete hostel. It may have active room allocations.');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedHostels.length} hostels?`)) {
      try {
        await api.post('/office/hostels/bulk-delete', { ids: selectedHostels });
        setSelectedHostels([]);
        fetchHostels();
      } catch (error) {
        console.error('Error deleting hostels:', error);
        alert('Failed to delete hostels.');
      }
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedHostels(filteredHostels.map(h => h.id));
    } else {
      setSelectedHostels([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedHostels(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const getOccupancyColor = (rate) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 50) return 'text-yellow-600';
    if (rate >= 30) return 'text-orange-600';
    return 'text-red-600';
  };

  const getOccupancyBarColor = (rate) => {
    if (rate >= 80) return 'bg-green-500';
    if (rate >= 50) return 'bg-yellow-500';
    if (rate >= 30) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const filteredHostels = hostels.filter(hostel =>
    hostel.hostel_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hostel.warden_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hostel.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate statistics
  const totalHostels = filteredHostels.length;
  const totalRooms = filteredHostels.reduce((sum, h) => sum + (h.total_rooms || 0), 0);
  const totalAvailable = filteredHostels.reduce((sum, h) => sum + (h.available_rooms || 0), 0);
  const overallOccupancy = totalRooms > 0 ? ((totalRooms - totalAvailable) / totalRooms * 100).toFixed(1) : 0;

  return (
    <AppLayout title="Hostel Management">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Hostel Management</h2>
            <p className="text-gray-500">Manage all school hostels and room allocations</p>
          </div>
          <div className="flex gap-2">
            {selectedHostels.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 size={16} />
                Delete Selected ({selectedHostels.length})
              </button>
            )}
            <Link to="/office/hostel/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <Plus size={16} />
                Add Hostel
              </button>
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500">Total Hostels</p>
            <p className="text-2xl font-bold text-gray-900">{totalHostels}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500">Total Rooms</p>
            <p className="text-2xl font-bold text-blue-600">{totalRooms}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500">Available Rooms</p>
            <p className="text-2xl font-bold text-green-600">{totalAvailable}</p>
          </div>
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500">Occupancy Rate</p>
            <p className={`text-2xl font-bold ${getOccupancyColor(overallOccupancy)}`}>
              {overallOccupancy}%
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, warden, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
              />
            </div>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Download size={16} />
            Export
          </button>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredHostels.length} of {hostels.length} hostels
        </p>

        {/* Hostels Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            ))
          ) : filteredHostels.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <Building2 size={48} className="mx-auto text-gray-300 mb-3" />
              <p>No hostels found</p>
              <Link to="/office/hostel/add">
                <button className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                  + Add Hostel
                </button>
              </Link>
            </div>
          ) : (
            filteredHostels.map((hostel) => {
              const occupancyRate = hostel.total_rooms > 0 
                ? ((hostel.total_rooms - hostel.available_rooms) / hostel.total_rooms * 100).toFixed(1)
                : 0;

              return (
                <div key={hostel.id} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow group">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedHostels.includes(hostel.id)}
                        onChange={() => handleSelectOne(hostel.id)}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <h3 className="font-semibold text-gray-900">{hostel.hostel_name}</h3>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      hostel.available_rooms > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {hostel.available_rooms > 0 ? '🟢 Available' : '🔴 Full'}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-2 text-sm text-gray-600">
                    {hostel.warden_name && (
                      <div className="flex items-center gap-2">
                        <Users size={14} className="text-gray-400" />
                        <span>Warden: {hostel.warden_name}</span>
                      </div>
                    )}
                    {hostel.contact_number && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-gray-400" />
                        <span>{hostel.contact_number}</span>
                      </div>
                    )}
                    {hostel.address && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-gray-400" />
                        <span className="line-clamp-1">{hostel.address}</span>
                      </div>
                    )}
                  </div>

                  {/* Room Stats */}
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Rooms</span>
                      <span className="font-medium text-gray-900">
                        {hostel.available_rooms} / {hostel.total_rooms} available
                      </span>
                    </div>
                    <div className="mt-1.5 w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getOccupancyBarColor(occupancyRate)}`}
                        style={{ width: `${Math.min(occupancyRate, 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-400">Occupancy</span>
                      <span className={`text-xs font-medium ${getOccupancyColor(occupancyRate)}`}>
                        {occupancyRate}%
                      </span>
                    </div>
                  </div>

                  {/* Amenities */}
                  {hostel.amenities && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500">Amenities</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {hostel.amenities.split(',').slice(0, 3).map((amenity, index) => (
                          <span key={index} className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600">
                            {amenity.trim()}
                          </span>
                        ))}
                        {hostel.amenities.split(',').length > 3 && (
                          <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-400">
                            +{hostel.amenities.split(',').length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                    <Link to={`/office/hostel/allocate?hostel=${hostel.id}`} className="flex-1">
                      <button className="w-full px-3 py-1.5 text-sm bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors">
                        <Users size={14} className="inline mr-1" />
                        Allocate Rooms
                      </button>
                    </Link>
                    <Link to={`/office/hostel/edit/${hostel.id}`}>
                      <button className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors">
                        <Edit size={16} />
                      </button>
                    </Link>
                    <button
                      onClick={() => handleDelete(hostel.id)}
                      className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6">
          <p className="text-sm text-gray-500">
            Showing 1-{Math.min(9, filteredHostels.length)} of {filteredHostels.length}
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">Previous</button>
            <button className="px-3 py-1 bg-purple-600 text-white rounded-lg text-sm">1</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">2</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">3</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">Next</button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}