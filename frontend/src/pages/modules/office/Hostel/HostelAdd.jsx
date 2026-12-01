import React, { useState } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Bed, Users, Phone, MapPin, Building2, Plus, X } from 'lucide-react';

export default function HostelAdd() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    hostel_name: '',
    total_rooms: '',
    available_rooms: '',
    warden_name: '',
    contact_number: '',
    address: '',
    amenities: '',
    rules: ''
  });
  const [amenitiesList, setAmenitiesList] = useState([]);
  const [amenityInput, setAmenityInput] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAddAmenity = () => {
    if (amenityInput.trim() && !amenitiesList.includes(amenityInput.trim())) {
      setAmenitiesList([...amenitiesList, amenityInput.trim()]);
      setAmenityInput('');
    }
  };

  const handleRemoveAmenity = (amenity) => {
    setAmenitiesList(amenitiesList.filter(a => a !== amenity));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate rooms
    if (parseInt(formData.available_rooms) > parseInt(formData.total_rooms)) {
      alert('Available rooms cannot exceed total rooms');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        amenities: amenitiesList.join(', ')
      };
      await api.post('/office/hostels', payload);
      alert('Hostel added successfully!');
      navigate('/office/hostel');
    } catch (error) {
      console.error('Error adding hostel:', error);
      alert('Failed to add hostel. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout title="Add Hostel">
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to="/office/hostel">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Add New Hostel</h2>
            <p className="text-gray-500">Enter hostel details below</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm space-y-6">
          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Building2 size={18} className="text-purple-500" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Hostel Name *</label>
                <input
                  type="text"
                  name="hostel_name"
                  required
                  value={formData.hostel_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                  placeholder="e.g., Boys Hostel - A Block"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Total Rooms *</label>
                <input
                  type="number"
                  name="total_rooms"
                  required
                  min="1"
                  value={formData.total_rooms}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                  placeholder="Number of rooms"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Available Rooms *</label>
                <input
                  type="number"
                  name="available_rooms"
                  required
                  min="0"
                  value={formData.available_rooms}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                  placeholder="Number of available rooms"
                />
                <p className="text-xs text-gray-400 mt-1">Must be less than or equal to total rooms</p>
              </div>
            </div>
          </div>

          {/* Warden & Contact */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Users size={18} className="text-blue-500" />
              Warden & Contact
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Warden Name</label>
                <input
                  type="text"
                  name="warden_name"
                  value={formData.warden_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                  placeholder="e.g., Dr. Sharma"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Number</label>
                <input
                  type="tel"
                  name="contact_number"
                  value={formData.contact_number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                  placeholder="9876543210"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea
                  name="address"
                  rows="2"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                  placeholder="Enter hostel address"
                />
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Plus size={18} className="text-green-500" />
              Amenities
            </h3>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={amenityInput}
                onChange={(e) => setAmenityInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddAmenity()}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                placeholder="Add amenity (e.g., Wi-Fi, AC, Attached Bathroom)"
              />
              <button
                type="button"
                onClick={handleAddAmenity}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {amenitiesList.map((amenity, index) => (
                <span key={index} className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                  {amenity}
                  <button
                    type="button"
                    onClick={() => handleRemoveAmenity(amenity)}
                    className="hover:text-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
              {amenitiesList.length === 0 && (
                <span className="text-sm text-gray-400">No amenities added yet</span>
              )}
            </div>
          </div>

          {/* Rules */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FileText size={18} className="text-amber-500" />
              Rules & Regulations
            </h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hostel Rules</label>
              <textarea
                name="rules"
                rows="4"
                value={formData.rules}
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
                placeholder="Enter hostel rules and regulations..."
              />
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-gray-100">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
            >
              <Save size={18} />
              {loading ? 'Adding...' : 'Add Hostel'}
            </button>
            <Link to="/office/hostel">
              <button type="button" className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </Link>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}