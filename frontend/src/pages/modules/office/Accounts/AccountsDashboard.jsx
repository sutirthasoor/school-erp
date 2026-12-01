import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  TrendingUp, TrendingDown, Wallet, 
  Plus, Search, Filter, Download,
  Calendar, FileText, DollarSign,
  PieChart, BarChart3, IndianRupee,
  Receipt, CreditCard, Landmark
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function AccountsDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalExpenditure: 0,
    netBalance: 0,
    monthlyRevenue: [],
    monthlyExpenditure: [],
    recentTransactions: []
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/office/accounts/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-xl font-bold text-gray-900">{loading ? '...' : value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <AppLayout title="Accounts">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Accounts</h2>
            <p className="text-gray-500">Manage revenue and expenditure</p>
          </div>
          <div className="flex gap-2">
            <Link to="/office/accounts/revenue/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                <Plus size={16} />
                Add Revenue
              </button>
            </Link>
            <Link to="/office/accounts/expenditure/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                <Plus size={16} />
                Add Expense
              </button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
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
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Link to="/office/accounts/revenue">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all cursor-pointer text-center">
              <TrendingUp size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Revenue</p>
            </div>
          </Link>
          <Link to="/office/accounts/expenditure">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-red-200 transition-all cursor-pointer text-center">
              <TrendingDown size={24} className="text-red-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Expenditure</p>
            </div>
          </Link>
          <Link to="/office/accounts/reports">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer text-center">
              <BarChart3 size={24} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Reports</p>
            </div>
          </Link>
          <Link to="/office/accounts/ledger">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-purple-200 transition-all cursor-pointer text-center">
              <FileText size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Ledger</p>
            </div>
          </Link>
        </div>

        {/* Recent Transactions Table */}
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
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="h-4 bg-gray-200 rounded" />
                      </td>
                    </tr>
                  ))
                ) : stats.recentTransactions?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  stats.recentTransactions?.map((transaction, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-gray-600">{formatDate(transaction.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{transaction.category}</td>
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