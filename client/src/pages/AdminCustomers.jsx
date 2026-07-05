import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Users, Search, ShoppingBag, DollarSign, Calendar, ChevronRight, X, Clock } from 'lucide-react';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Detail Modal State
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [selectedCustomerDetails, setSelectedCustomerDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/users/customers');
      setCustomers(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleOpenDetails = async (id) => {
    setSelectedCustomerId(id);
    setSelectedCustomerDetails(null);
    setLoadingDetails(true);

    try {
      const res = await api.get(`/users/customers/${id}`);
      setSelectedCustomerDetails(res.data);
      setLoadingDetails(false);
    } catch (err) {
      console.error(err);
      setLoadingDetails(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-green-950/20 dark:text-green-400">Delivered</span>;
      case 'Cancelled':
        return <span className="bg-red-100 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-red-950/20 dark:text-red-400">Cancelled</span>;
      default:
        return <span className="bg-blue-105 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-blue-950/20 dark:text-blue-400">{status}</span>;
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight dark:text-white">Customer Database</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review active clients, inspect billing records, and audit individual order history logs.</p>
      </div>

      {/* Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium max-w-md">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search size={15} />
          </span>
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search name, email, company..."
            className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
          />
        </div>
      </div>

      {/* Table Box */}
      {loading ? (
        <div className="h-96 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"></div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Customer / Company</th>
                  <th className="pb-3 font-semibold">Email Address</th>
                  <th className="pb-3 font-semibold">Phone Contact</th>
                  <th className="pb-3 font-semibold">Bookings</th>
                  <th className="pb-3 font-semibold">Total Revenue</th>
                  <th className="pb-3 font-semibold">Registered</th>
                  <th className="pb-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-850">
                {filteredCustomers.map((c) => (
                  <tr key={c.id} className="text-slate-655 dark:text-slate-350 hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-4">
                      <strong className="text-slate-900 dark:text-white block font-bold text-sm">{c.name}</strong>
                      <span className="text-[10px] text-slate-450 dark:text-slate-400 mt-0.5 block">{c.companyName || 'Individual Account'}</span>
                    </td>
                    <td className="py-4">{c.email}</td>
                    <td className="py-4 font-medium">{c.phone || 'N/A'}</td>
                    <td className="py-4 font-bold">{c.orderCount} orders</td>
                    <td className="py-4 font-black text-primary-500 dark:text-white">${c.totalSpent.toFixed(2)}</td>
                    <td className="py-4 text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-4 text-right">
                      <button 
                        onClick={() => handleOpenDetails(c.id)}
                        className="text-primary-500 hover:text-primary font-bold inline-flex items-center gap-1 hover:gap-1.5 transition-all"
                      >
                        Inspect History
                        <ChevronRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Customer Details Modal Panel */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-3xl w-full rounded-3xl p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in scale-in duration-200">
            <button 
              onClick={() => setSelectedCustomerId(null)}
              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-800 dark:hover:text-white rounded-lg"
            >
              <X size={18} />
            </button>

            {loadingDetails || !selectedCustomerDetails ? (
              <div className="p-20 text-center animate-pulse text-xs text-slate-400">
                Fetching historical details...
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Header detail */}
                <div className="border-b border-slate-100 dark:border-slate-850 pb-4">
                  <span className="text-[10px] text-slate-400 font-bold block">CLIENT METRICS SHEET</span>
                  <h3 className="text-xl font-bold dark:text-white mt-0.5">{selectedCustomerDetails.profile.name}</h3>
                  <span className="text-xs text-slate-500 mt-1 block">{selectedCustomerDetails.profile.email} • {selectedCustomerDetails.profile.companyName || 'Individual'}</span>
                </div>

                {/* Aggregate stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Total Order Count</span>
                    <strong className="text-lg text-primary dark:text-white font-black">{selectedCustomerDetails.stats.orderCount} orders</strong>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Revenue Contributed</span>
                    <strong className="text-lg text-green-600 dark:text-white font-black">${selectedCustomerDetails.stats.totalSpent.toFixed(2)}</strong>
                  </div>
                  <div className="p-4 bg-slate-50 dark:bg-slate-850/50 rounded-2xl border border-slate-100 dark:border-slate-800 text-xs">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block mb-1">Primary Phone Contact</span>
                    <strong className="text-sm text-slate-800 dark:text-slate-200 block font-bold mt-1.5">{selectedCustomerDetails.profile.phone || 'N/A'}</strong>
                  </div>
                </div>

                <div className="text-xs">
                  <span className="block text-[9px] text-slate-400 uppercase font-bold mb-1">Default Delivery Address</span>
                  <p className="p-3 bg-slate-50 dark:bg-slate-850/30 border border-slate-100 dark:border-slate-800 rounded-xl leading-relaxed">
                    {selectedCustomerDetails.profile.address || 'No shipping address recorded.'}
                  </p>
                </div>

                {/* History Table list */}
                <div className="space-y-3 pt-3">
                  <h4 className="font-bold text-sm dark:text-white">Order History Log</h4>
                  {selectedCustomerDetails.orders.length === 0 ? (
                    <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-100 dark:border-slate-850 rounded-2xl">
                      No order history log found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto border border-slate-100 dark:border-slate-850 rounded-2xl">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 dark:bg-slate-850/50 border-b border-slate-200 dark:border-slate-850 text-slate-400 font-bold uppercase tracking-wider">
                            <th className="p-3 font-semibold">ID</th>
                            <th className="p-3 font-semibold">Print Product</th>
                            <th className="p-3 font-semibold text-right">Qty</th>
                            <th className="p-3 font-semibold text-right">Net Spent</th>
                            <th className="p-3 font-semibold">Workflow Phase</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                          {selectedCustomerDetails.orders.map((o) => (
                            <tr key={o._id} className="text-slate-655 dark:text-slate-350">
                              <td className="p-3 font-bold text-slate-900 dark:text-white">{o.orderId}</td>
                              <td className="p-3">{o.productName}</td>
                              <td className="p-3 text-right font-medium">{o.quantity} pcs</td>
                              <td className="p-3 text-right font-bold text-slate-900 dark:text-white">${o.priceDetails.total.toFixed(2)}</td>
                              <td className="p-3">{getStatusBadge(o.currentStatus)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminCustomers;
