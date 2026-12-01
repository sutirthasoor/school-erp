import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye, 
  Filter, Download, User, Mail, Phone,
  Users, IndianRupee, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function ParentList() {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ working_status: '' });
  const [selectedParents, setSelectedParents] = useState([]);

  useEffect(() => {
    fetchParents();
  }, []);

  const fetchParents = async () => {
    try {
      const response = await api.get('/admin/parents');
      setParents(response.data.data || []);
    } catch (error) {
      console.error('Error fetching parents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this parent?')) {
      try {
        await api.delete(`/admin/parents/${id}`);
        fetchParents();
      } catch (error) {
        console.error('Error deleting parent:', error);
        alert('Failed to delete parent. They may have linked students.');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedParents.length} parents?`)) {
      try {
        await api.post('/admin/parents/bulk-delete', { ids: selectedParents });
        setSelectedParents([]);
        fetchParents();
      } catch (error) {
        console.error('Error deleting parents:', error);
        alert('Failed to delete parents.');
      }
    }
  };

  const filteredParents = parents.filter(parent => {
    const matchesSearch = parent.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         parent.parent_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         parent.child_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         parent.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = !filters.working_status || parent.working_status === filters.working_status;
    return matchesSearch && matchesStatus;
  });

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedParents(filteredParents.map(p => p.id));
    } else {
      setSelectedParents([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedParents(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  return (
    <AppLayout title="Parent Management">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Parents & Guardians</h2>
            <p className="text-gray-500">Manage all parents and guardians in the school</p>
          </div>
          <div className="flex gap-2">
            {selectedParents.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 size={16} />
                Delete Selected ({selectedParents.length})
              </button>
            )}
            <Link to="/admin/parents/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <Plus size={18} />
                Add Parent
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
                placeholder="Search by name, ID, or child's name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={filters.working_status}
            onChange={(e) => setFilters({ ...filters, working_status: e.target.value })}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-purple-500 outline-none"
          >
            <option value="">All Status</option>
            <option value="working">Working</option>
            <option value="non-working">Non-Working</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Download size={16} />
            Export
          </button>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredParents.length} of {parents.length} parents
        </p>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedParents.length === filteredParents.length && filteredParents.length > 0}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Child</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Working Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Income</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">PTM</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={8} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredParents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No parents found
                    </td>
                  </tr>
                ) : (
                  filteredParents.map((parent) => (
                    <tr key={parent.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedParents.includes(parent.id)}
                          onChange={() => handleSelectOne(parent.id)}
                          className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-purple-600">{parent.parent_id}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                            <span className="text-xs font-medium text-purple-600">
                              {parent.name?.charAt(0) || 'P'}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{parent.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">{parent.child_name || '-'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          parent.working_status === 'working' 
                            ? 'bg-green-100 text-green-700' 
                            : parent.working_status === 'non-working'
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}>
                          {parent.working_status || 'N/A'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {parent.annual_income ? formatCurrency(parent.annual_income) : '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {parent.ptm_attendance || 0} attended
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <Link to={`/admin/parents/${parent.id}`}>
                            <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                              <Eye size={16} />
                            </button>
                          </Link>
                          <Link to={`/admin/parents/edit/${parent.id}`}>
                            <button className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors">
                              <Edit size={16} />
                            </button>
                          </Link>
                          <button
                            onClick={() => handleDelete(parent.id)}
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

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-gray-500">
            Showing 1-{Math.min(10, filteredParents.length)} of {filteredParents.length}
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