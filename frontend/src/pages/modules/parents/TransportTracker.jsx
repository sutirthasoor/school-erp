import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useParams, Link } from 'react-router-dom';
import { 
  ChevronLeft, Bus, MapPin,
  Clock, AlertCircle, CheckCircle,
  RefreshCw, Navigation
} from 'lucide-react';
import { formatDate, formatDateTime } from '../../../utils/helpers';

export default function TransportTracker() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [busData, setBusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchTransportData();
    // Refresh every 30 seconds
    const interval = setInterval(fetchTransportData, 30000);
    return () => clearInterval(interval);
  }, [childId]);

  const fetchTransportData = async () => {
    try {
      const response = await api.get(`/parents/children/${childId}/transport`);
      setChild(response.data.child);
      setBusData(response.data.bus);
    } catch (error) {
      console.error('Error fetching transport data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchTransportData();
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'on-route': return 'text-green-600';
      case 'delayed': return 'text-yellow-600';
      case 'arrived': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'on-route': return 'bg-green-100 text-green-700';
      case 'delayed': return 'bg-yellow-100 text-yellow-700';
      case 'arrived': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'on-route': return <Navigation size={16} className="text-green-500 animate-pulse" />;
      case 'delayed': return <AlertCircle size={16} className="text-yellow-500" />;
      case 'arrived': return <CheckCircle size={16} className="text-blue-500" />;
      default: return <Bus size={16} className="text-gray-500" />;
    }
  };

  return (
    <AppLayout title="Transport Tracker">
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
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <Bus size={24} className="text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{child.name}'s Transport</h2>
                    <p className="text-sm text-gray-500">Bus {busData?.bus_number || 'N/A'} • {busData?.route || 'No route assigned'}</p>
                  </div>
                </div>
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                  {refreshing ? 'Updating...' : 'Refresh'}
                </button>
              </div>
            </div>

            {busData ? (
              <>
                {/* Status Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Status</p>
                    <div className="flex items-center gap-2 mt-1">
                      {getStatusIcon(busData.status)}
                      <span className={`text-lg font-bold ${getStatusColor(busData.status)}`}>
                        {busData.status?.replace('-', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">ETA</p>
                    <p className="text-lg font-bold text-gray-900">
                      {busData.eta || 'N/A'}
                    </p>
                    {busData.eta && (
                      <p className="text-xs text-gray-400">Estimated time of arrival</p>
                    )}
                  </div>
                  <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
                    <p className="text-sm text-gray-500">Last Updated</p>
                    <p className="text-sm font-medium text-gray-900">
                      {busData.last_updated ? formatDateTime(busData.last_updated) : 'N/A'}
                    </p>
                    <p className="text-xs text-gray-400">Live GPS tracking</p>
                  </div>
                </div>

                {/* Route Map Placeholder */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin size={18} className="text-red-500" />
                      <h3 className="font-semibold text-gray-900">Live Route Tracking</h3>
                    </div>
                    <span className="text-xs text-green-600 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      Live
                    </span>
                  </div>
                  <div className="p-4">
                    <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center text-gray-400 border border-dashed border-gray-300">
                      <div className="text-center">
                        <MapPin size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-sm">Map view will appear here</p>
                        <p className="text-xs">Google Maps integration showing bus location</p>
                        <div className="flex items-center gap-4 mt-4 text-xs">
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded-full bg-blue-500" />
                            Bus Location
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded-full bg-green-500" />
                            Current Position
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-3 h-3 rounded-full bg-red-500" />
                            Drop-off Point
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Route Details */}
                <div className="mt-6 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="font-semibold text-gray-900">Route Details</h3>
                  </div>
                  <div className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Bus Number</span>
                        <span className="font-medium text-gray-900">{busData.bus_number}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Driver Name</span>
                        <span className="font-medium text-gray-900">{busData.driver_name || 'N/A'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Driver Contact</span>
                        <span className="font-medium text-gray-900">{busData.driver_contact || 'N/A'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Pickup Point</span>
                        <span className="font-medium text-gray-900">{busData.pickup_point || 'N/A'}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Drop-off Time</span>
                        <span className="font-medium text-gray-900">{busData.dropoff_time || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-100">
                  <div className="flex items-start gap-3">
                    <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-700">Emergency Contact</p>
                      <p className="text-sm text-red-600 mt-1">
                        In case of emergency, contact the school transport office:
                        <span className="block font-medium mt-1">
                          📞 {busData.emergency_contact || 'N/A'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                <Bus size={48} className="mx-auto text-gray-300 mb-3" />
                <p className="text-lg font-medium text-gray-900">No Transport Assigned</p>
                <p className="text-sm text-gray-500">Your child is not assigned to any bus route.</p>
                <p className="text-sm text-gray-400 mt-1">Contact the school for transport arrangements.</p>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Bus size={48} className="mx-auto text-gray-300 mb-3" />
            <p>Child not found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}