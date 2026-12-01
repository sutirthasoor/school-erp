import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye,
  Filter, Download, Receipt,
  CheckCircle, XCircle, Clock,
  FileText, User, Calendar, 
  TrendingUp, TrendingDown, ArrowRightLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function VoucherList() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [selectedVouchers, setSelectedVouchers] = useState([]);

  useEffect(() => {
    fetchVouchers();
  }, []);

  const fetchVouchers = async () => {
    try {
      const response = await api.get('/accounting/vouchers');
      setVouchers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching vouchers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this voucher?')) {
      try {
        await api.delete(`/accounting/vouchers/${id}`);
        fetchVouchers();
      } catch (error) {
        console.error('Error deleting voucher:', error);
        alert('Failed to delete voucher.');
      }
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Delete ${selectedVouchers.length} vouchers?`)) {
      try {
        await api.post('/accounting/vouchers/bulk-delete', { ids: selectedVouchers });
        setSelectedVouchers([]);
        fetchVouchers();
      } catch (error) {
        console.error('Error deleting vouchers:', error);
        alert('Failed to delete vouchers.');
      }
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedVouchers(filteredVouchers.map(v => v.id));
    } else {
      setSelectedVouchers([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedVouchers(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const filteredVouchers = vouchers.filter(voucher => {
    const matchesSearch = voucher.voucher_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         voucher.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         voucher.reference_no?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || voucher.type === filterType;
    const matchesDate = !filterDate || voucher.date === filterDate;
    return matchesSearch && matchesType && matchesDate;
  });

  const getTypeColor = (type) => {
    switch(type) {
      case 'receipt': return 'bg-green-100 text-green-700 border-green-200';
      case 'payment': return 'bg-red-100 text-red-700 border-red-200';
      case 'contra': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'receipt': return <TrendingUp size={14} className="text-green-500" />;
      case 'payment': return <TrendingDown size={14} className="text-red-500" />;
      case 'contra': return <ArrowRightLeft size={14} className="text-blue-500" />;
      default: return null;
    }
  };

  const totalAmount = filteredVouchers.reduce((sum, v) => sum + v.amount, 0);
  const totalReceipts = filteredVouchers.filter(v => v.type === 'receipt').reduce((sum, v) => sum + v.amount, 0);
  const totalPayments = filteredVouchers.filter(v => v.type === 'payment').reduce((sum, v) => sum + v.amount, 0);
  const totalContra = filteredVouchers.filter(v => v.type === 'contra').reduce((sum, v) => sum + v.amount, 0);

  return (
    <AppLayout title="Vouchers">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Vouchers</h2>
            <p className="text-gray-500">Manage all vouchers (Receipt, Payment, Contra)</p>
          </div>
          <div className="flex gap-2">
            {selectedVouchers.length > 0 && (
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 size={16} />
                Delete Selected ({selectedVouchers.length})
              </button>
            )}
            <Link to="/accounting/vouchers/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus size={16} />
                Add Voucher
              </button>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-500">Total Vouchers</p>
            <p className="text-2xl font-bold text-gray-900">{filteredVouchers.length}</p>
          </div>
          <div className="bg-green-50 rounded-xl p-4 border border-green-200">
            <p className="text-sm text-green-700">Receipts</p>
            <p className="text-2xl font-bold text-green-700">{formatCurrency(totalReceipts)}</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 border border-red-200">
            <p className="text-sm text-red-700">Payments</p>
            <p className="text-2xl font-bold text-red-700">{formatCurrency(totalPayments)}</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
            <p className="text-sm text-blue-700">Contra</p>
            <p className="text-2xl font-bold text-blue-700">{formatCurrency(totalContra)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by voucher #, description, or reference..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          >
            <option value="all">All Types</option>
            <option value="receipt">Receipt</option>
            <option value="payment">Payment</option>
            <option value="contra">Contra</option>
          </select>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          />
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Download size={16} />
            Export
          </button>
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          Showing {filteredVouchers.length} of {vouchers.length} vouchers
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
                      checked={selectedVouchers.length === filteredVouchers.length && filteredVouchers.length > 0}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Voucher #</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={8} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredVouchers.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      <Receipt size={32} className="mx-auto text-gray-300 mb-2" />
                      <p>No vouchers found</p>
                      <Link to="/accounting/vouchers/add">
                        <button className="mt-2 text-sm text-blue-600 hover:text-blue-700">Create your first voucher →</button>
                      </Link>
                    </td>
                  </tr>
                ) : (
                  filteredVouchers.map((voucher) => (
                    <tr key={voucher.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedVouchers.includes(voucher.id)}
                          onChange={() => handleSelectOne(voucher.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3 text-sm font-mono font-semibold text-blue-600">{voucher.voucher_number}</td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getTypeColor(voucher.type)}`}>
                          {getTypeIcon(voucher.type)}
                          {voucher.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-[200px] truncate">{voucher.description}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(voucher.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{voucher.reference_no || '—'}</td>
                      <td className={`px-4 py-3 text-sm font-semibold text-right ${
                        voucher.type === 'receipt' ? 'text-green-600' : 
                        voucher.type === 'payment' ? 'text-red-600' : 
                        'text-blue-600'
                      }`}>
                        {voucher.type === 'receipt' ? '+' : voucher.type === 'payment' ? '-' : '↔'}
                        {formatCurrency(voucher.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1">
                          <Link to={`/accounting/vouchers/${voucher.id}`}>
                            <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                              <Eye size={16} />
                            </button>
                          </Link>
                          <Link to={`/accounting/vouchers/edit/${voucher.id}`}>
                            <button className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg transition-colors">
                              <Edit size={16} />
                            </button>
                          </Link>
                          <button
                            onClick={() => handleDelete(voucher.id)}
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
            Showing 1-{Math.min(10, filteredVouchers.length)} of {filteredVouchers.length}
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">Previous</button>
            <button className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm">1</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">2</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">3</button>
            <button className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm">Next</button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}