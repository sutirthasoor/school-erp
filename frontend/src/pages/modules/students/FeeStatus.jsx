import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { IndianRupee, Calendar, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';

export default function FeeStatus() {
  const [feeData, setFeeData] = useState({
    total: 0,
    paid: 0,
    pending: 0,
    transactions: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeeStatus();
  }, []);

  const fetchFeeStatus = async () => {
    try {
      const response = await api.get('/students/fees');
      setFeeData(response.data.data);
    } catch (error) {
      console.error('Error fetching fee status:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'paid': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      case 'overdue': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'paid': return <CheckCircle size={16} className="text-green-500" />;
      case 'pending': return <AlertCircle size={16} className="text-yellow-500" />;
      case 'overdue': return <AlertCircle size={16} className="text-red-500" />;
      default: return null;
    }
  };

  return (
    <AppLayout title="Fee Status">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Fee & Dues Status</h2>
          <p className="text-gray-500">View your fee summary and payment history</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Fees</p>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? '...' : formatCurrency(feeData.total)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">Amount Paid</p>
            <p className="text-2xl font-bold text-green-600">
              {loading ? '...' : formatCurrency(feeData.paid)}
            </p>
          </div>
          <div className={`bg-white rounded-xl border p-6 shadow-sm ${
            feeData.pending > 0 ? 'border-red-200' : 'border-gray-100'
          }`}>
            <p className="text-sm text-gray-500">Pending Dues</p>
            <p className={`text-2xl font-bold ${
              feeData.pending > 0 ? 'text-red-600' : 'text-gray-900'
            }`}>
              {loading ? '...' : formatCurrency(feeData.pending)}
            </p>
          </div>
        </div>

        {/* Payment History */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Payment History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : feeData.transactions?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No payment history found
                    </td>
                  </tr>
                ) : (
                  feeData.transactions.map((transaction, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {formatDate(transaction.date)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900">
                        {transaction.description}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {formatCurrency(transaction.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(transaction.status)}`}>
                          {getStatusIcon(transaction.status)}
                          {transaction.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {transaction.receipt && (
                          <button className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-sm">
                            <Download size={14} />
                            Download
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dues Breakdown */}
        {feeData.pending > 0 && (
          <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-700">Pending Dues Alert</p>
                <p className="text-sm text-red-600">
                  You have pending fees of {formatCurrency(feeData.pending)}. 
                  Please clear your dues by {formatDate(feeData.due_date)}.
                </p>
                <p className="text-xs text-red-500 mt-1">
                  Contact the accounts department for payment assistance.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}