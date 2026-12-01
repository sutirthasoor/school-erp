import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  IndianRupee, CreditCard, Calendar, 
  CheckCircle, AlertCircle, Download,
  QrCode, ChevronRight, Printer,
  FileText, Clock
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';

export default function FeePaymentHub() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await api.get('/parents/fees/invoices');
      setInvoices(response.data.data || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayInvoice = async (invoiceId) => {
    setProcessing(true);
    try {
      const response = await api.post(`/parents/fees/pay`, {
        invoice_id: invoiceId,
        payment_method: paymentMethod
      });
      alert(`Payment successful! Transaction ID: ${response.data.transaction_id}`);
      fetchInvoices();
      setSelectedInvoice(null);
    } catch (error) {
      console.error('Error processing payment:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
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
      case 'pending': return <Clock size={16} className="text-yellow-500" />;
      case 'overdue': return <AlertCircle size={16} className="text-red-500" />;
      default: return null;
    }
  };

  const totalPending = invoices
    .filter(i => i.status === 'pending' || i.status === 'overdue')
    .reduce((sum, i) => sum + i.amount, 0);

  const totalPaid = invoices
    .filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <AppLayout title="Fee Payment">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Fee Payment Hub</h2>
          <p className="text-gray-500">View and pay fees online securely</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">Total Fees</p>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? '...' : formatCurrency(totalPaid + totalPending)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
            <p className="text-sm text-gray-500">Amount Paid</p>
            <p className="text-2xl font-bold text-green-600">
              {loading ? '...' : formatCurrency(totalPaid)}
            </p>
          </div>
          <div className={`bg-white rounded-xl border p-6 shadow-sm ${
            totalPending > 0 ? 'border-red-200' : 'border-gray-100'
          }`}>
            <p className="text-sm text-gray-500">Pending Dues</p>
            <p className={`text-2xl font-bold ${totalPending > 0 ? 'text-red-600' : 'text-gray-900'}`}>
              {loading ? '...' : formatCurrency(totalPending)}
            </p>
          </div>
        </div>

        {/* Invoices List */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Invoices</h3>
              <p className="text-sm text-gray-500">All your fee invoices</p>
            </div>
            <div className="flex gap-2">
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none text-sm"
              >
                <option value="card">Credit/Debit Card</option>
                <option value="upi">UPI</option>
                <option value="netbanking">Net Banking</option>
              </select>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="px-6 py-4 animate-pulse">
                  <div className="h-16 bg-gray-100 rounded" />
                </div>
              ))
            ) : invoices.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500">
                <FileText size={48} className="mx-auto text-gray-300 mb-3" />
                <p>No invoices found</p>
              </div>
            ) : (
              invoices.map((invoice) => (
                <div key={invoice.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-gray-900">{invoice.description}</h4>
                        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                          {getStatusIcon(invoice.status)}
                          {invoice.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-1">
                        <span>Invoice: #{invoice.number}</span>
                        <span>Due: {formatDate(invoice.due_date)}</span>
                        <span>Child: {invoice.child_name}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(invoice.amount)}</p>
                        {invoice.status === 'paid' && (
                          <p className="text-xs text-green-600">Paid on {formatDate(invoice.paid_date)}</p>
                        )}
                      </div>
                      {invoice.status === 'pending' || invoice.status === 'overdue' ? (
                        <button
                          onClick={() => setSelectedInvoice(invoice)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          <CreditCard size={16} />
                          Pay Now
                        </button>
                      ) : (
                        <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                          <Download size={16} />
                          Receipt
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Payment Modal */}
        {selectedInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Confirm Payment</h3>
                  <p className="text-sm text-gray-500">Invoice #{selectedInvoice.number}</p>
                </div>
                <button
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <XCircle size={20} className="text-gray-500" />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Amount to Pay</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {formatCurrency(selectedInvoice.amount)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`p-3 rounded-lg border-2 text-center transition-colors ${
                        paymentMethod === 'card' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <CreditCard size={20} className={`mx-auto mb-1 ${paymentMethod === 'card' ? 'text-blue-500' : 'text-gray-400'}`} />
                      <span className="text-xs text-gray-600">Card</span>
                    </button>
                    <button
                      onClick={() => setPaymentMethod('upi')}
                      className={`p-3 rounded-lg border-2 text-center transition-colors ${
                        paymentMethod === 'upi' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <QrCode size={20} className={`mx-auto mb-1 ${paymentMethod === 'upi' ? 'text-blue-500' : 'text-gray-400'}`} />
                      <span className="text-xs text-gray-600">UPI</span>
                    </button>
                    <button
                      onClick={() => setPaymentMethod('netbanking')}
                      className={`p-3 rounded-lg border-2 text-center transition-colors ${
                        paymentMethod === 'netbanking' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <IndianRupee size={20} className={`mx-auto mb-1 ${paymentMethod === 'netbanking' ? 'text-blue-500' : 'text-gray-400'}`} />
                      <span className="text-xs text-gray-600">Net Banking</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <p className="text-xs text-amber-700">
                    <AlertCircle size={12} className="inline mr-1" />
                    Secure payment powered by Razorpay. Your card details are encrypted.
                  </p>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => handlePayInvoice(selectedInvoice.id)}
                    disabled={processing}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {processing ? (
                      <>
                        <Clock size={16} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard size={16} />
                        Pay Now
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setSelectedInvoice(null)}
                    className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}