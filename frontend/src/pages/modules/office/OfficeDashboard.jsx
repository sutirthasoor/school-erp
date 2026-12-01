import React, { useState, useEffect } from 'react';
import AppLayout from '../../../components/layout/AppLayout';
import api from '../../../services/api';
import { useAuth } from '../../../contexts/AuthContext';
import { 
  Building2, Bed, Users, CalendarCheck,
  Wrench, TrendingUp, TrendingDown,
  AlertCircle, CheckCircle, Clock,
  Plus, Eye, Edit, Trash2,
  MapPin, Phone, Mail, IndianRupee,
  Receipt, FileText, DollarSign,
  Landmark, Wallet, CreditCard
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../../utils/helpers';
import { Link } from 'react-router-dom';

export default function OfficeDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    // Facilities
    totalFacilities: 0,
    availableFacilities: 0,
    underMaintenance: 0,
    pendingBookings: 0,
    // Hostel
    totalHostels: 0,
    totalRooms: 0,
    availableRooms: 0,
    occupancyRate: 0,
    totalHostelStudents: 0,
    // Accounts & Finances
    totalRevenue: 0,
    totalExpenditure: 0,
    netBalance: 0,
    pendingFees: 0,
    totalCollections: 0,
    collectionRate: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/office/dashboard');
      setStats(response.data.stats);
      setRecentBookings(response.data.recentBookings || []);
      setRecentTransactions(response.data.recentTransactions || []);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ label, value, icon: Icon, color, subtitle, trend }) => (
    <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 font-medium">{label}</p>
          <p className="text-xl font-bold text-gray-900 mt-1">{loading ? '...' : value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-1 text-xs ${trend.up ? 'text-green-600' : 'text-red-600'}`}>
              {trend.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{trend.value}% from last month</span>
            </div>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon size={18} className="text-white" />
        </div>
      </div>
    </div>
  );

  const BookingItem = ({ facility, bookedBy, date, time, status }) => (
    <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className={`w-2 h-12 rounded-full ${
        status === 'approved' ? 'bg-green-500' :
        status === 'pending' ? 'bg-yellow-500' :
        status === 'rejected' ? 'bg-red-500' :
        'bg-gray-300'
      }`} />
      <div className="flex-1">
        <p className="font-medium text-gray-900">{facility}</p>
        <p className="text-sm text-gray-500">Booked by: {bookedBy}</p>
        <p className="text-xs text-gray-400">{formatDate(date)} • {time}</p>
      </div>
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
        status === 'approved' ? 'bg-green-100 text-green-700' :
        status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
        status === 'rejected' ? 'bg-red-100 text-red-700' :
        'bg-gray-100 text-gray-500'
      }`}>
        {status || 'N/A'}
      </span>
    </div>
  );

  const TransactionItem = ({ description, amount, type, date, status }) => (
    <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className={`w-2 h-12 rounded-full ${
        type === 'revenue' ? 'bg-green-500' : 'bg-red-500'
      }`} />
      <div className="flex-1">
        <p className="font-medium text-gray-900">{description}</p>
        <p className="text-xs text-gray-400">{formatDate(date)}</p>
      </div>
      <div className="text-right">
        <p className={`font-semibold ${type === 'revenue' ? 'text-green-600' : 'text-red-600'}`}>
          {type === 'revenue' ? '+' : '-'}{formatCurrency(amount)}
        </p>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
          status === 'completed' ? 'bg-green-100 text-green-700' :
          status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {status || 'N/A'}
        </span>
      </div>
    </div>
  );

  return (
    <AppLayout title="Office Dashboard">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Office Management Dashboard 👋
          </h2>
          <p className="text-gray-500">Manage facilities, hostel, accounts, and finances</p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Link to="/office/facilities/add">
            <button className="w-full p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
              <Plus size={16} className="inline mr-2" />
              Add Facility
            </button>
          </Link>
          <Link to="/office/hostel/add">
            <button className="w-full p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium">
              <Plus size={16} className="inline mr-2" />
              Add Hostel
            </button>
          </Link>
          <Link to="/office/accounts/revenue">
            <button className="w-full p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium">
              <TrendingUp size={16} className="inline mr-2" />
              Add Revenue
            </button>
          </Link>
          <Link to="/office/finances/collections">
            <button className="w-full p-3 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors text-sm font-medium">
              <CreditCard size={16} className="inline mr-2" />
              Collect Fees
            </button>
          </Link>
        </div>

        {/* Stats Grid - Facilities & Hostel */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
          <StatCard 
            label="Facilities" 
            value={stats.totalFacilities} 
            icon={Building2} 
            color="bg-blue-500"
            subtitle={`${stats.availableFacilities || 0} available`}
          />
          <StatCard 
            label="Under Maintenance" 
            value={stats.underMaintenance} 
            icon={Wrench} 
            color="bg-amber-500"
          />
          <StatCard 
            label="Hostels" 
            value={stats.totalHostels} 
            icon={Bed} 
            color="bg-purple-500"
          />
          <StatCard 
            label="Occupancy" 
            value={`${stats.occupancyRate || 0}%`} 
            icon={Users} 
            color="bg-green-500"
            subtitle={`${stats.availableRooms || 0} rooms available`}
          />
          <StatCard 
            label="Pending Bookings" 
            value={stats.pendingBookings} 
            icon={CalendarCheck} 
            color="bg-red-500"
          />
          <StatCard 
            label="Hostel Students" 
            value={stats.totalHostelStudents} 
            icon={Users} 
            color="bg-indigo-500"
          />
        </div>

        {/* Stats Grid - Accounts & Finances */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
          <StatCard 
            label="Total Revenue" 
            value={formatCurrency(stats.totalRevenue)} 
            icon={TrendingUp} 
            color="bg-green-500"
            trend={{ up: true, value: 12.5 }}
          />
          <StatCard 
            label="Total Expenditure" 
            value={formatCurrency(stats.totalExpenditure)} 
            icon={TrendingDown} 
            color="bg-red-500"
            trend={{ up: false, value: 3.2 }}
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
            icon={AlertCircle} 
            color="bg-orange-500"
          />
          <StatCard 
            label="Collection Rate" 
            value={`${stats.collectionRate || 0}%`} 
            icon={CheckCircle} 
            color="bg-teal-500"
          />
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Bookings */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarCheck size={18} className="text-blue-500" />
                <h3 className="font-semibold text-gray-900">Recent Bookings</h3>
              </div>
              <Link to="/office/facilities/bookings">
                <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
              </Link>
            </div>
            <div className="p-4 space-y-2 max-h-[300px] overflow-y-auto">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                ))
              ) : recentBookings.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <CalendarCheck size={32} className="mx-auto text-gray-300 mb-2" />
                  <p>No recent bookings</p>
                </div>
              ) : (
                recentBookings.map((booking, index) => (
                  <BookingItem key={index} {...booking} />
                ))
              )}
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Receipt size={18} className="text-green-500" />
                <h3 className="font-semibold text-gray-900">Recent Transactions</h3>
              </div>
              <Link to="/office/accounts">
                <button className="text-sm text-blue-600 hover:text-blue-700">View All →</button>
              </Link>
            </div>
            <div className="p-4 space-y-2 max-h-[300px] overflow-y-auto">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 bg-gray-100 rounded-lg animate-pulse" />
                ))
              ) : recentTransactions.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <Receipt size={32} className="mx-auto text-gray-300 mb-2" />
                  <p>No recent transactions</p>
                </div>
              ) : (
                recentTransactions.map((transaction, index) => (
                  <TransactionItem key={index} {...transaction} />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Link to="/office/facilities">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer text-center">
              <Building2 size={24} className="text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Facilities</p>
            </div>
          </Link>
          <Link to="/office/hostel">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-purple-200 transition-all cursor-pointer text-center">
              <Bed size={24} className="text-purple-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Hostel</p>
            </div>
          </Link>
          <Link to="/office/accounts">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all cursor-pointer text-center">
              <Landmark size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Accounts</p>
            </div>
          </Link>
          <Link to="/office/finances">
            <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-amber-200 transition-all cursor-pointer text-center">
              <Wallet size={24} className="text-amber-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-900">Finances</p>
            </div>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}