import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { ShoppingBag, FileText, User, ChevronRight, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

const CustomerDashboard = () => {
  const [stats, setStats] = useState({ totalOrders: 0, pendingOrders: 0, completedOrders: 0, cancelledOrders: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/dashboard/customer');
        setStats(res.data.metrics);
        setRecentOrders(res.data.recentOrders);
        setNotifications(res.data.notifications);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-1 rounded-full dark:bg-green-900/20 dark:text-green-400">Delivered</span>;
      case 'Cancelled':
        return <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-1 rounded-full dark:bg-red-900/20 dark:text-red-400">Cancelled</span>;
      case 'Pending':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-1 rounded-full dark:bg-amber-900/20 dark:text-amber-400">Pending Approval</span>;
      default:
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-1 rounded-full dark:bg-blue-900/20 dark:text-blue-400">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-28 rounded-2xl bg-white dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800"></div>)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 rounded-2xl bg-white dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800"></div>
          <div className="h-96 rounded-2xl bg-white dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div>
        <h1 className="text-2xl font-black tracking-tight dark:text-white">Customer Workspace</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Submit custom designs, track print workflows, and inspect quotes in real-time.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { name: 'Total Print Orders', value: stats.totalOrders, color: 'text-primary-500' },
          { name: 'In Production Pipeline', value: stats.pendingOrders, color: 'text-blue-500' },
          { name: 'Fulfilled & Shipped', value: stats.completedOrders, color: 'text-green-500' },
          { name: 'Cancelled Orders', value: stats.cancelledOrders, color: 'text-red-500' }
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-6 shadow-premium">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{stat.name}</span>
            <span className={`block text-3xl font-black mt-2 ${stat.color}`}>{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Quick Actions Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/dashboard/order/new" className="bg-primary text-white p-6 rounded-2xl hover:bg-primary-light transition-all flex items-center justify-between group shadow-premium hover:shadow-premium-hover">
          <div>
            <ShoppingBag size={24} className="text-accent mb-3" />
            <h3 className="font-bold text-base">Place Print Order</h3>
            <p className="text-xs text-slate-200 mt-1">Configure size, gsm, materials & upload files.</p>
          </div>
          <ChevronRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
        </Link>

        <Link to="/dashboard/quotes" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl hover:border-primary transition-all flex items-center justify-between group shadow-premium hover:shadow-premium-hover">
          <div>
            <FileText size={24} className="text-primary-500 mb-3" />
            <h3 className="font-bold text-base dark:text-white">Request Quotation</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Get custom quotes for bulk volume prints.</p>
          </div>
          <ChevronRight size={20} className="text-slate-400 group-hover:translate-x-1.5 transition-transform" />
        </Link>

        <Link to="/dashboard/profile" className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-6 rounded-2xl hover:border-primary transition-all flex items-center justify-between group shadow-premium hover:shadow-premium-hover">
          <div>
            <User size={24} className="text-primary-500 mb-3" />
            <h3 className="font-bold text-base dark:text-white">Profile & Delivery</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Update company details and shipping address.</p>
          </div>
          <ChevronRight size={20} className="text-slate-400 group-hover:translate-x-1.5 transition-transform" />
        </Link>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4">Recent Printing Orders</h3>
            
            {recentOrders.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Clock size={40} className="mx-auto text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-sm">No printing orders placed yet.</p>
                <Link to="/dashboard/order/new" className="text-primary-500 text-xs font-bold hover:underline block mt-2">Submit your first print config</Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="pb-3 font-semibold">Order ID</th>
                      <th className="pb-3 font-semibold">Product</th>
                      <th className="pb-3 font-semibold">Quantity</th>
                      <th className="pb-3 font-semibold">Total Price</th>
                      <th className="pb-3 font-semibold">Workflow Status</th>
                      <th className="pb-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {recentOrders.map((order) => (
                      <tr key={order._id} className="text-slate-600 dark:text-slate-350 hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                        <td className="py-3.5 font-bold text-slate-950 dark:text-white">{order.orderId}</td>
                        <td className="py-3.5 font-medium">{order.productName}</td>
                        <td className="py-3.5">{order.quantity} pcs</td>
                        <td className="py-3.5 font-bold text-primary dark:text-white">${order.priceDetails.total.toFixed(2)}</td>
                        <td className="py-3.5">{getStatusBadge(order.currentStatus)}</td>
                        <td className="py-3.5 text-right">
                          <Link to={`/dashboard/orders/${order._id}`} className="text-primary-500 hover:text-primary font-bold">Track</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {recentOrders.length > 0 && (
            <div className="text-center border-t border-slate-100 dark:border-slate-800 pt-4 mt-4">
              <Link to="/dashboard/orders" className="text-xs text-primary font-semibold hover:underline">View all purchase history</Link>
            </div>
          )}
        </div>

        {/* Recent activity timeline */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4 font-poppins">Production Activity Logs</h3>
          
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 leading-relaxed">
              No recent logs. Changes in order status will log here.
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.slice(0, 5).map((log) => (
                <div key={log._id} className="flex gap-3 text-xs">
                  <div className="mt-0.5">
                    {log.type === 'success' ? (
                      <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                    ) : (
                      <Clock size={16} className="text-primary-500 shrink-0" />
                    )}
                  </div>
                  <div>
                    <span className="block font-bold text-slate-850 dark:text-white">{log.title}</span>
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed mt-0.5">{log.message}</p>
                    <span className="text-[10px] text-slate-400 block mt-1">
                      {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerDashboard;
