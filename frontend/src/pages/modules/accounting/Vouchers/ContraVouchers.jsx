import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Search, Plus, Edit, Trash2, Eye,
  Download, Receipt, ArrowRightLeft,
  Calendar, FileText, User
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function ContraVouchers() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchVouchers();
  }, []);

  const fetchVouchers = async () => {
    try {
      const response = await api.get('/accounting/vouchers', { params: { type: 'contra' } });
      setVouchers(response.data.data || []);
    } catch (error) {
      console.error('Error fetching contra vouchers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this contra voucher?')) {
      try {
        await api.delete(`/accounting/vouchers/${id}`);
        fetchVouchers();
      } catch (error) {
        console.error('Error deleting voucher:', error);
        alert('Failed to delete voucher.');
      }
    }
  };

  const filteredVouchers = vouchers.filter(voucher =>
    voucher.voucher_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voucher.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    voucher.reference_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAmount = filteredVouchers.reduce((sum, v) => sum + v.amount, 0);

  return (
    <AppLayout title="Contra Vouchers">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <ArrowRightLeft size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Contra Vouchers</h2>
              <p className="text-gray-500">All contra (transfer) vouchers</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link to="/accounting/vouchers/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Plus size={16} />
                New Contra
              </button>
            </Link>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={16} />
              Export
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-200 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-700">Total Contra</p>
              <p className="text-2xl font-bold text-blue-700">{filteredVouchers.length}</p>
            </div>
            <div>
              <p className="text-sm text-blue-700">Total Amount</p>
              <p className="text-2xl font-bold text-blue-700">{formatCurrency(totalAmount)}</p>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-xs text-blue-700">This Month</p>
                <p className="text-lg font-bold text-blue-700">
                  {formatCurrency(filteredVouchers
                    .filter(v => new Date(v.date).getMonth() === new Date().getMonth())
                    .reduce((sum, v) => sum + v.amount, 0))}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-blue-700">This Year</p>
                <p className="text-lg font-bold text-blue-700">
                  {formatCurrency(filteredVouchers
                    .filter(v => new Date(v.date).getFullYear() === new Date().getFullYear())
                    .reduce((sum, v) => sum + v.amount, 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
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
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Voucher #</th>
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
                      <td colSpan={6} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : filteredVouchers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      <ArrowRightLeft size={32} className="mx-auto text-gray-300 mb-2" />
                      <p>No contra vouchers found</p>
                    </td>
                  </tr>
                ) : (
                  filteredVouchers.map((voucher) => (
                    <tr key={voucher.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-mono font-semibold text-blue-600">{voucher.voucher_number}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{voucher.description}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(voucher.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{voucher.reference_no || '—'}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-blue-600 text-right">
                        ↔ {formatCurrency(voucher.amount)}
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
      </div>
    </AppLayout>
  );
}