import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye,
  Filter, Download, Building2, 
  Wrench, CheckCircle, AlertCircle,
  MapPin, Calendar, Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../../../utils/helpers';

export default function FacilityList() {
  const [facilities, setFacilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ type: '', status: '' });

  useEffect(() => {
    fetchFacilities();
  }, []);

  const fetchFacilities = async () => {
    try {
      const response = await api.get('/office/facilities');
      setFacilities(response.data.data || []);
    } catch (error) {
      console.error('Error fetching facilities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this facility?')) {
      try {
        await api.delete(`/office/facilities/${id}`);
        fetchFacilities();
      } catch (error) {
        console.error('Error deleting facility:', error);
        alert('Failed to delete facility. It may have active bookings.');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Available': return 'bg-green-100 text-green-700';
      case 'Under Maintenance': return 'bg-yellow-100 text-yellow-700';
      case 'Unavailable': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Available': return <CheckCircle size={14} className="text-green-500" />;
      case 'Under Maintenance': return <Wrench size={14} className="text-yellow-500" />;
      case 'Unavailable': return <AlertCircle size={14} className="text-red-500" />;
      default: return null;
    }
  };

  const filteredFacilities = facilities.filter(facility => {
    const matchesSearch = facility.facility_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         facility.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         facility.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !filters.type || facility.type === filters.type;
    const matchesStatus = !filters.status || facility.status === filters.status;
    return matchesSearch && matchesType && matchesStatus;
  });

  const uniqueTypes = [...new Set(facilities.map(f => f.type).filter(Boolean))];
  const uniqueStatuses = ['Available', 'Under Maintenance', 'Unavailable'];

  return (
    <AppLayout title="Facilities">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Facilities</h2>
            <p className="text-gray-500">Manage all school facilities</p>
          </div>
          <div className="flex gap-2">
            <Link to="/office/facilities/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus size={16} />
                Add Facility
              </button>
            </Link>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search facilities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          >
            <option value="">All Types</option>
            {uniqueTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          >
            <option value="">All Status</option>
            {uniqueStatuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Download size={16} />
            Export
          </button>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredFacilities.length} of {facilities.length} facilities
        </p>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            ))
          ) : filteredFacilities.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <Building2 size={48} className="mx-auto text-gray-300 mb-3" />
              <p>No facilities found</p>
            </div>
          ) : (
            filteredFacilities.map((facility) => (
              <div key={facility.id} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{facility.facility_name}</h3>
                    <p className="text-sm text-gray-500">{facility.type}</p>
                  </div>
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(facility.status)}`}>
                    {getStatusIcon(facility.status)}
                    {facility.status || 'N/A'}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  {facility.location && (
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-gray-400" />
                      <span>{facility.location}</span>
                    </div>
                  )}
                  {facility.capacity && (
                    <div className="flex items-center gap-2">
                      <Users size={14} className="text-gray-400" />
                      <span>Capacity: {facility.capacity}</span>
                    </div>
                  )}
                  {facility.maintenance_schedule && (
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-gray-400" />
                      <span>Maintenance: {formatDate(facility.maintenance_schedule)}</span>
                    </div>
                  )}
                </div>

                {facility.description && (
                  <p className="text-sm text-gray-500 mt-3 line-clamp-2">{facility.description}</p>
                )}

                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                  <Link to={`/office/facilities/bookings?facility=${facility.id}`} className="flex-1">
                    <button className="w-full px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                      View Bookings
                    </button>
                  </Link>
                  <Link to={`/office/facilities/edit/${facility.id}`}>
                    <button className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors">
                      <Edit size={16} />
                    </button>
                  </Link>
                  <button
                    onClick={() => handleDelete(facility.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}