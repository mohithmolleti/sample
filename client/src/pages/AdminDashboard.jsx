import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { DollarSign, Package, Users, FileText, ChevronRight, TrendingUp, UserCheck, ShieldAlert } from 'lucide-react';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    customersCount: 0,
    totalRevenue: 0,
    todayOrdersCount: 0,
    pendingQuotes: 0
  });
  const [chartData, setChartData] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        const res = await api.get('/dashboard/admin');
        setMetrics(res.data.metrics);
        setChartData(res.data.revenueChart);
        setRecentOrders(res.data.recentOrders);
        setRecentCustomers(res.data.recentCustomers);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchAdminStats();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return <span className="bg-green-105 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-green-950/20 dark:text-green-400">Delivered</span>;
      case 'Cancelled':
        return <span className="bg-red-105 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-red-950/20 dark:text-red-400">Cancelled</span>;
      case 'Pending':
        return <span className="bg-amber-105 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-amber-950/20 dark:text-amber-400">Pending</span>;
      default:
        return <span className="bg-blue-105 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-blue-950/20 dark:text-blue-400">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></div>
          <div className="h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></div>
        </div>
      </div>
    );
  }

  // Calculate highest revenue point for SVG scaling
  const maxRevenue = Math.max(...chartData.map(d => d.revenue), 1000);

  return (
    <div className="space-y-8">
      {/* Header title */}
      <div>
        <h1 className="text-2xl font-black tracking-tight dark:text-white">Executive Admin Suite</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Platform summaries, revenue charts, and staff assignments.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { name: 'Monthly Revenue', value: `$${metrics.totalRevenue.toLocaleString()}`, color: 'text-primary-500', icon: DollarSign },
          { name: 'Total Print Orders', value: metrics.totalOrders, color: 'text-blue-500', icon: Package },
          { name: 'Active Customer DB', value: metrics.customersCount, color: 'text-green-500', icon: Users },
          { name: 'Pending Quote review', value: metrics.pendingQuotes, color: 'text-accent', icon: FileText }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 shadow-premium flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">{item.name}</span>
                <span className={`block text-2xl font-black mt-2 ${item.color}`}>{item.value}</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850/50 text-slate-450 dark:text-slate-400">
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts & Analytics row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue Chart Widget (SVG based for reliability) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                <TrendingUp size={18} className="text-primary-500" />
                Revenue Performance
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Aggregate value of print bookings completed in last 6 months.</p>
            </div>
          </div>

          {/* SVG Bar Chart */}
          <div className="h-64 w-full flex items-end justify-between gap-2.5 pt-6 relative px-4">
            {/* Chart grid background lines */}
            <div className="absolute inset-x-0 bottom-6 border-b border-slate-100 dark:border-slate-800"></div>
            <div className="absolute inset-x-0 bottom-24 border-b border-slate-100 dark:border-slate-800/50"></div>
            <div className="absolute inset-x-0 bottom-44 border-b border-slate-100 dark:border-slate-800/30"></div>

            {chartData.map((data, idx) => {
              // Calculate height percentages (leave 40px padding for labels)
              const heightPct = (data.revenue / maxRevenue) * 75; // max 75% height
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group relative z-10">
                  {/* Hover tooltip */}
                  <span className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-slate-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg transition-opacity duration-200 shadow-md">
                    ${data.revenue.toLocaleString()}
                  </span>
                  
                  {/* Animated Bar */}
                  <div 
                    className="w-full sm:w-12 bg-primary-500 rounded-t-xl transition-all duration-500 group-hover:bg-accent cursor-pointer"
                    style={{ height: `${heightPct}%`, minHeight: '8px' }}
                  ></div>

                  {/* Label */}
                  <span className="text-[10px] font-bold text-slate-450 dark:text-slate-400 mt-3.5">
                    {data.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent CustomersDB Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4 flex items-center gap-1.5">
              <UserCheck size={18} className="text-primary-500" />
              New Customer Logins
            </h3>
            
            {recentCustomers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No customer registrations recorded.
              </div>
            ) : (
              <div className="space-y-4">
                {recentCustomers.map((c) => (
                  <div key={c.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-850 flex items-center justify-center font-bold text-slate-700 dark:text-slate-350">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span className="block font-bold text-slate-850 dark:text-white truncate max-w-[130px]">{c.name}</span>
                        <span className="text-[10px] text-slate-400 block truncate max-w-[130px]">{c.email}</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-medium text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="text-center border-t border-slate-100 dark:border-slate-800 pt-4 mt-4">
            <Link to="/admin/customers" className="text-xs text-primary font-bold hover:underline flex items-center justify-center gap-1.5">
              Browse Client Directory
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

      </div>

      {/* Bottom Row: Recent Orders list */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4">Pending Workflow Queue</h3>
        
        {recentOrders.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            No printing bookings requested in the system.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Client Name</th>
                  <th className="pb-3 font-semibold">Print Product</th>
                  <th className="pb-3 font-semibold">Volume</th>
                  <th className="pb-3 font-semibold">Revenue Booking</th>
                  <th className="pb-3 font-semibold">Current Phase</th>
                  <th className="pb-3 font-semibold text-right">Process Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="text-slate-655 dark:text-slate-350 hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 font-bold text-slate-900 dark:text-white">{order.orderId}</td>
                    <td className="py-3.5 font-medium">{order.customerName}</td>
                    <td className="py-3.5">{order.productName}</td>
                    <td className="py-3.5">{order.quantity} units</td>
                    <td className="py-3.5 font-bold text-primary dark:text-white">${order.priceDetails.total.toFixed(2)}</td>
                    <td className="py-3.5">{getStatusBadge(order.currentStatus)}</td>
                    <td className="py-3.5 text-right">
                      <Link to={`/admin/orders?search=${order.orderId}`} className="text-primary hover:text-primary-dark font-bold">Manage</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
