import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Wallet, CreditCard, IndianRupee, 
  Plus, Search, Filter, Download,
  Calendar, FileText, DollarSign,
  PieChart, BarChart3, TrendingUp,
  TrendingDown, CheckCircle, AlertCircle,
  Clock, Users, BookOpen
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function FinanceDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCollections: 0,
    pendingFees: 0,
    overdueFees: 0,
    collectionRate: 0,
    feeBreakdown: {
      tuition: 0,
      exam: 0,
      late: 0,
      infrastructure: 0
    },
    recentCollections: []
  });

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const fetchFinanceData = async () => {
    try {
      const response = await api.get('/office/finances/dashboard');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching finance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color, subtitle }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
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

  const FeeTypeCard = ({ label, value, icon: Icon, color }) => (
    <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={14} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-sm font-bold text-gray-900">{formatCurrency(value)}</p>
        </div>
      </div>
    </div>
  );

  return (
    <AppLayout title="Finances">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Finances</h2>
            <p className="text-gray-500">Manage fee collections and financial tracking</p>
          </div>
          <div className="flex gap-2">
            <Link to="/office/finances/collections/add">
              <button className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors">
                <Plus size={16} />
                Collect Fee
              </button>
            </Link>
            <Link to="/office/finances/reports">
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <Download size={16} />
                Reports
              </button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            label="Total Collections" 
            value={formatCurrency(stats.totalCollections)} 
            icon={Wallet} 
            color="bg-green-500"
          />
          <StatCard 
            label="Pending Fees" 
            value={formatCurrency(stats.pendingFees)} 
            icon={Clock} 
            color="bg-yellow-500"
          />
          <StatCard 
            label="Overdue Fees" 
            value={formatCurrency(stats.overdueFees)} 
            icon={AlertCircle} 
            color="bg-red-500"
          />
          <StatCard 
            label="Collection Rate" 
            value={`${stats.collectionRate || 0}%`} 
            icon={CheckCircle} 
            color="bg-blue-500"
            subtitle={`${stats.totalCollections > 0 ? 'On track' : 'No collections yet'}`}
          />
        </div>

        {/* Fee Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <FeeTypeCard 
            label="Tuition Fees" 
            value={stats.feeBreakdown?.tuition || 0} 
            icon={BookOpen} 
            color="bg-blue-500"
          />
          <FeeTypeCard 
            label="Exam Fees" 
            value={stats.feeBreakdown?.exam || 0} 
            icon={FileText} 
            color="bg-purple-500"
          />
          <FeeTypeCard 
            label="Late Fees" 
            value={stats.feeBreakdown?.late || 0} 
            icon={Clock} 
            color="bg-orange-500"
          />
          <FeeTypeCard 
            label="Infrastructure Fees" 
            value={stats.feeBreakdown?.infrastructure || 0} 
            icon={Building2} 
            color="bg-teal-500"
          />
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Link to="/office/finances/collections/tuition">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer text-center">
              <BookOpen size={24} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Tuition Fees</p>
            </div>
          </Link>
          <Link to="/office/finances/collections/exam">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-purple-200 transition-all cursor-pointer text-center">
              <FileText size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Exam Fees</p>
            </div>
          </Link>
          <Link to="/office/finances/collections/late">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-orange-200 transition-all cursor-pointer text-center">
              <Clock size={24} className="text-orange-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Late Fees</p>
            </div>
          </Link>
          <Link to="/office/finances/collections/infrastructure">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-teal-200 transition-all cursor-pointer text-center">
              <Building2 size={24} className="text-teal-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Infrastructure</p>
            </div>
          </Link>
        </div>

        {/* Recent Collections */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Recent Collections</h3>
            <Link to="/office/finances/collections">
              <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fee Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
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
                ) : stats.recentCollections?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No collections found
                    </td>
                  </tr>
                ) : (
                  stats.recentCollections?.map((collection, index) => (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{collection.student_name}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          collection.fee_type === 'tuition' ? 'bg-blue-100 text-blue-700' :
                          collection.fee_type === 'exam' ? 'bg-purple-100 text-purple-700' :
                          collection.fee_type === 'late' ? 'bg-orange-100 text-orange-700' :
                          'bg-teal-100 text-teal-700'
                        }`}>
                          {collection.fee_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-green-600">{formatCurrency(collection.amount)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          collection.status === 'paid' ? 'bg-green-100 text-green-700' :
                          collection.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {collection.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{formatDate(collection.date)}</td>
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