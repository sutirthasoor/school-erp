import React, { useState, useEffect } from 'react';
import AppLayout from '../../../../components/layout/AppLayout';
import api from '../../../../services/api';
import { 
  Download, Printer, Search, Filter,
  Calendar, FileText, IndianRupee,
  TrendingUp, TrendingDown, PieChart,
  BarChart3, Users, BookOpen,
  Clock, CheckCircle, AlertCircle,
  DollarSign, Wallet
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../../utils/helpers';

export default function CollectionReports() {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState({
    summary: {
      totalCollected: 0,
      totalPending: 0,
      totalOverdue: 0,
      collectionRate: 0,
      monthlyTrend: []
    },
    byFeeType: [],
    byClass: [],
    recentCollections: []
  });
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  });
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    fetchReport();
  }, [dateRange, filterType]);

  const fetchReport = async () => {
    try {
      const response = await api.get('/office/finances/collection-reports', {
        params: {
          start_date: dateRange.start,
          end_date: dateRange.end,
          fee_type: filterType !== 'all' ? filterType : undefined
        }
      });
      setReportData(response.data.data);
    } catch (error) {
      console.error('Error fetching collection report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/office/finances/collection-reports/export', {
        params: {
          start_date: dateRange.start,
          end_date: dateRange.end,
          fee_type: filterType !== 'all' ? filterType : undefined
        },
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `collection_report_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Failed to export report.');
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

  const FeeTypeCard = ({ label, value, icon: Icon, color, percentage }) => (
    <div className="bg-white rounded-xl p-3 border border-gray-100 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon size={14} className="text-white" />
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-500">{label}</p>
          <p className="text-sm font-bold text-gray-900">{formatCurrency(value)}</p>
        </div>
        {percentage && (
          <span className="text-xs font-medium text-gray-500">{percentage}%</span>
        )}
      </div>
    </div>
  );

  return (
    <AppLayout title="Collection Reports">
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Collection Reports</h2>
            <p className="text-gray-500">Analyze fee collections and financial performance</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download size={16} />
              Export Report
            </button>
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Printer size={16} />
              Print
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-gray-400" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none text-sm"
            />
            <span className="text-gray-400">to</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none text-sm"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-200 focus:border-blue-500 outline-none"
          >
            <option value="all">All Fee Types</option>
            <option value="tuition">Tuition Fees</option>
            <option value="exam">Exam Fees</option>
            <option value="late">Late Fees</option>
            <option value="infrastructure">Infrastructure Fees</option>
          </select>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard 
            label="Total Collected" 
            value={formatCurrency(reportData.summary?.totalCollected || 0)} 
            icon={Wallet} 
            color="bg-green-500"
          />
          <StatCard 
            label="Pending Fees" 
            value={formatCurrency(reportData.summary?.totalPending || 0)} 
            icon={Clock} 
            color="bg-yellow-500"
          />
          <StatCard 
            label="Overdue Fees" 
            value={formatCurrency(reportData.summary?.totalOverdue || 0)} 
            icon={AlertCircle} 
            color="bg-red-500"
          />
          <StatCard 
            label="Collection Rate" 
            value={`${reportData.summary?.collectionRate || 0}%`} 
            icon={CheckCircle} 
            color="bg-blue-500"
            subtitle={`${reportData.summary?.totalCollected > 0 ? 'On track' : 'No collections'}`}
          />
        </div>

        {/* Fee Type Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <FeeTypeCard 
            label="Tuition Fees" 
            value={reportData.byFeeType?.tuition || 0} 
            icon={BookOpen} 
            color="bg-blue-500"
            percentage={reportData.summary?.totalCollected > 0 ? 
              ((reportData.byFeeType?.tuition || 0) / reportData.summary?.totalCollected * 100).toFixed(1) : 0}
          />
          <FeeTypeCard 
            label="Exam Fees" 
            value={reportData.byFeeType?.exam || 0} 
            icon={FileText} 
            color="bg-purple-500"
            percentage={reportData.summary?.totalCollected > 0 ? 
              ((reportData.byFeeType?.exam || 0) / reportData.summary?.totalCollected * 100).toFixed(1) : 0}
          />
          <FeeTypeCard 
            label="Late Fees" 
            value={reportData.byFeeType?.late || 0} 
            icon={Clock} 
            color="bg-orange-500"
            percentage={reportData.summary?.totalCollected > 0 ? 
              ((reportData.byFeeType?.late || 0) / reportData.summary?.totalCollected * 100).toFixed(1) : 0}
          />
          <FeeTypeCard 
            label="Infrastructure Fees" 
            value={reportData.byFeeType?.infrastructure || 0} 
            icon={Building2} 
            color="bg-teal-500"
            percentage={reportData.summary?.totalCollected > 0 ? 
              ((reportData.byFeeType?.infrastructure || 0) / reportData.summary?.totalCollected * 100).toFixed(1) : 0}
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Class-wise Collection */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Users size={18} className="text-blue-500" />
                Class-wise Collection
              </h3>
            </div>
            <div className="p-4 space-y-3">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 bg-gray-100 rounded-lg animate-pulse" />
                ))
              ) : reportData.byClass?.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <BarChart3 size={32} className="mx-auto text-gray-300 mb-2" />
                  <p>No class-wise data available</p>
                </div>
              ) : (
                reportData.byClass?.map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-700">Class {item.class}</span>
                      <span className="text-sm font-medium text-gray-900">{formatCurrency(item.total)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${item.percentage >= 80 ? 'bg-green-500' : item.percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${Math.min(item.percentage, 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-gray-400 mt-0.5">
                      <span>{item.count} students</span>
                      <span>{item.percentage}%</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Monthly Trend */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-green-500" />
                Monthly Collection Trend
              </h3>
            </div>
            <div className="p-4">
              {loading ? (
                <div className="h-48 bg-gray-100 rounded-lg animate-pulse" />
              ) : reportData.summary?.monthlyTrend?.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-sm">
                  <PieChart size={32} className="mx-auto text-gray-300 mb-2" />
                  <p>No monthly data available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reportData.summary?.monthlyTrend?.map((month, index) => (
                    <div key={index}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-700">{month.month}</span>
                        <span className="text-sm font-medium text-gray-900">{formatCurrency(month.amount)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="h-3 rounded-full bg-gradient-to-r from-blue-400 to-blue-600"
                          style={{ width: `${Math.min((month.amount / reportData.summary?.totalCollected) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Collections */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Recent Collections</h3>
            <span className="text-sm text-gray-500">
              {reportData.recentCollections?.length || 0} entries
            </span>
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
                ) : reportData.recentCollections?.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                      No collections found
                    </td>
                  </tr>
                ) : (
                  reportData.recentCollections?.map((collection, index) => (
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