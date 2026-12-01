import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { 
  TrendingUp, TrendingDown, Wallet, 
  IndianRupee, Receipt, FileText,
  BarChart3, PieChart, Calendar,
  Download, Plus, Eye, Edit,
  Landmark, CreditCard, DollarSign,
  BookOpen, Clock, CheckCircle, AlertCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../utils/helpers';

export default function AccountingDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenditure: 0,
    netBalance: 0,
    pendingFees: 0,
    totalVouchers: 0,
    totalLedgers: 0,
    monthlyRevenue: [],
    monthlyExpenditure: [],
    recentTransactions: []
  });

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/accounting/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-900">{loading ? '...' : value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <AppLayout title="Accounting Dashboard">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Accounting Dashboard</h2>
            <p className="text-gray-500">Complete financial management overview</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Download size={16} />
              Export Report
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Link to="/accounting/vouchers/add">
            <button className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
              <Plus size={16} className="inline mr-2" />
              Add Voucher
            </button>
          </Link>
          <Link to="/accounting/ledgers/add">
            <button className="w-full p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium">
              <Plus size={16} className="inline mr-2" />
              Add Ledger
            </button>
          </Link>
          <Link to="/accounting/bills/add">
            <button className="w-full p-3 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
              <Plus size={16} className="inline mr-2" />
              Add Bill
            </button>
          </Link>
          <Link to="/accounting/fees/collection">
            <button className="w-full p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
              <Plus size={16} className="inline mr-2" />
              Collect Fee
            </button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
          <StatCard 
            label="Total Revenue" 
            value={formatCurrency(stats.totalRevenue)} 
            icon={TrendingUp} 
            color="bg-green-500"
          />
          <StatCard 
            label="Total Expenditure" 
            value={formatCurrency(stats.totalExpenditure)} 
            icon={TrendingDown} 
            color="bg-red-500"
          />
          <StatCard 
            label="Net Balance" 
            value={formatCurrency(stats.netBalance)} 
            icon={Wallet} 
            color={stats.netBalance >= 0 ? 'bg-blue-500' : 'bg-red-500'}
          />
          <StatCard 
            label="Pending Fees" 
            value={formatCurrency(stats.pendingFees)} 
            icon={Clock} 
            color="bg-orange-500"
          />
          <StatCard 
            label="Vouchers" 
            value={stats.totalVouchers} 
            icon={Receipt} 
            color="bg-purple-500"
          />
          <StatCard 
            label="Ledgers" 
            value={stats.totalLedgers} 
            icon={BookOpen} 
            color="bg-teal-500"
          />
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Link to="/accounting/vouchers">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer text-center">
              <Receipt size={24} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Vouchers</p>
              <p className="text-xs text-gray-400">Manage all vouchers</p>
            </div>
          </Link>
          <Link to="/accounting/ledgers">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-purple-200 transition-all cursor-pointer text-center">
              <BookOpen size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Ledgers</p>
              <p className="text-xs text-gray-400">Account ledgers</p>
            </div>
          </Link>
          <Link to="/accounting/fees">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all cursor-pointer text-center">
              <IndianRupee size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Fees</p>
              <p className="text-xs text-gray-400">Fee collections</p>
            </div>
          </Link>
          <Link to="/accounting/reports">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-amber-200 transition-all cursor-pointer text-center">
              <BarChart3 size={24} className="text-amber-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Reports</p>
              <p className="text-xs text-gray-400">Financial reports</p>
            </div>
          </Link>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Recent Transactions</h3>
            <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={4} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : stats.recentTransactions?.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  stats.recentTransactions?.map((transaction, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(transaction.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-900">{transaction.description}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          transaction.type === 'revenue' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {transaction.type}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-sm font-semibold text-right ${
                        transaction.type === 'revenue' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'revenue' ? '+' : '-'}{formatCurrency(transaction.amount)}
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