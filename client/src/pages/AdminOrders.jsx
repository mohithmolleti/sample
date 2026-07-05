import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import { Package, Search, SlidersHorizontal, Download, FileText, CheckCircle2, UserCheck, RefreshCw, X } from 'lucide-react';

const AdminOrders = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialSearch = queryParams.get('search') || '';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState('All');

  // Selected Order details
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Management actions state
  const [statusVal, setStatusVal] = useState('');
  const [commentVal, setCommentVal] = useState('');
  const [designerVal, setDesignerVal] = useState('');
  const [staffVal, setStaffVal] = useState('');
  const [updating, setUpdating] = useState(false);

  // Invoice Modal
  const [showInvoice, setShowInvoice] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
      if (res.data.length > 0) {
        // Auto-select first order matching query or first in list
        const queryMatch = res.data.find(o => o.orderId === initialSearch);
        setSelectedOrder(queryMatch || res.data[0]);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update selected order inputs when active order changes
  useEffect(() => {
    if (selectedOrder) {
      setStatusVal(selectedOrder.currentStatus);
      setCommentVal('');
      setDesignerVal(selectedOrder.assignedDesigner || '');
      setStaffVal(selectedOrder.assignedStaff || '');
    }
  }, [selectedOrder]);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);

    try {
      const res = await api.put(`/orders/${selectedOrder._id}/status`, {
        status: statusVal,
        comments: commentVal || `Order status updated to ${statusVal}.`,
        assignedDesigner: designerVal,
        assignedStaff: staffVal
      });

      setUpdating(false);
      alert('Order specifications and staff assignments updated successfully.');
      
      // Update local state list
      setOrders(prev => prev.map(o => o._id === selectedOrder._id ? res.data.order : o));
      setSelectedOrder(res.data.order);
      setCommentVal('');
    } catch (err) {
      console.error(err);
      setUpdating(false);
      alert('Failed to update order processing details.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Delivered':
        return <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-1 rounded-full dark:bg-green-900/20 dark:text-green-400">Delivered</span>;
      case 'Cancelled':
        return <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2.5 py-1 rounded-full dark:bg-red-900/20 dark:text-red-400">Cancelled</span>;
      case 'Pending':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-1 rounded-full dark:bg-amber-900/20 dark:text-amber-400">Pending</span>;
      default:
        return <span className="bg-blue-100 text-blue-850 text-[10px] font-bold px-2.5 py-1 rounded-full dark:bg-blue-900/20 dark:text-blue-400">{status}</span>;
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.orderId.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          order.productName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || order.currentStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const apiBase = import.meta.env.VITE_API_URL || 'http://13.62.226.178:5000';

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight dark:text-white">Order Processing Portal</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review customer artworks, assign designer plates, adjust statuses, and download print PDFs.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
          <div className="lg:col-span-1 h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
          <div className="lg:col-span-2 h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Order list queue */}
          <div className="lg:col-span-1 space-y-4">
            
            {/* Search and Filters */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium space-y-3">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <Search size={15} />
                </span>
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ID, Client..."
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-primary dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <SlidersHorizontal size={14} className="text-slate-400 shrink-0" />
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1.5 text-xs focus:outline-none dark:text-white"
                >
                  <option value="All">All statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Artwork Review">Artwork Review</option>
                  <option value="Approved">Approved</option>
                  <option value="Printing">Printing</option>
                  <option value="Quality Check">Quality Check</option>
                  <option value="Packaging">Packaging</option>
                  <option value="Out For Delivery">Out For Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* List box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium space-y-2 max-h-[550px] overflow-y-auto">
              {filteredOrders.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">No print orders match these criteria.</div>
              ) : (
                filteredOrders.map((o) => (
                  <div 
                    key={o._id}
                    onClick={() => setSelectedOrder(o)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedOrder?._id === o._id 
                        ? 'border-primary bg-primary-100/10 dark:bg-slate-800' 
                        : 'border-slate-100 dark:border-slate-800 bg-slate-50/20 hover:bg-slate-50 dark:hover:bg-slate-850/50'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">{o.orderId}</span>
                        <span className="text-[10px] text-slate-400 block truncate max-w-[130px] mt-0.5">{o.customerName}</span>
                      </div>
                      <div>
                        {getStatusBadge(o.currentStatus)}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-450 dark:text-slate-400 mt-2.5">
                      <span>{o.productName}</span>
                      <span className="font-bold">${o.priceDetails.total.toFixed(2)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>

          {/* Right Column: Order specifications sheet and status updating */}
          <div className="lg:col-span-2 space-y-6">
            {selectedOrder ? (
              <div className="space-y-6">
                
                {/* Specs Summary card */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
                  <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">PRINT SPEC SHEET</span>
                      <h3 className="text-xl font-bold dark:text-white mt-0.5">{selectedOrder.orderId} - {selectedOrder.productName}</h3>
                    </div>
                    <button 
                      onClick={() => setShowInvoice(true)}
                      className="btn-secondary text-xs flex items-center gap-1.5 py-1.5 px-3"
                    >
                      <FileText size={14} />
                      Invoice Details
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs border-b border-slate-100 dark:border-slate-800 pb-5">
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Client Contact</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{selectedOrder.customerName}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Product Specs</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedOrder.productSpec.size}, {selectedOrder.productSpec.material}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Weight / Finish</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedOrder.productSpec.gsm} GSM, {selectedOrder.productSpec.finish}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Quantity</span>
                      <span className="font-black text-slate-900 dark:text-white">{selectedOrder.quantity} units</span>
                    </div>
                  </div>

                  <div className="text-xs space-y-2 text-slate-655 dark:text-slate-400">
                    <p><strong className="text-slate-850 dark:text-slate-350">Delivery Destination:</strong> {selectedOrder.deliveryAddress}</p>
                    {selectedOrder.specialInstructions && (
                      <p><strong className="text-slate-850 dark:text-slate-350">Special Packing Instructions:</strong> {selectedOrder.specialInstructions}</p>
                    )}
                  </div>

                  {selectedOrder.artworkFile && (
                    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/40 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <Package size={20} className="text-primary-500 shrink-0" />
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white block">{selectedOrder.artworkFile.filename}</span>
                          <span className="text-[10px] text-slate-400">{(selectedOrder.artworkFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                        </div>
                      </div>
                      <a 
                        href={`${apiBase}${selectedOrder.artworkFile.filepath}`}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="btn-primary py-2 px-4 text-[10px] flex items-center gap-1.5"
                      >
                        <Download size={12} />
                        Download Artwork
                      </a>
                    </div>
                  )}
                </div>

                {/* Management Update form */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <UserCheck size={18} className="text-primary-500" />
                    Production Operations & Status Updates
                  </h3>

                  <form onSubmit={handleUpdateStatus} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Assign Designer */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Assign Designer Coordinator</label>
                        <input 
                          type="text" 
                          value={designerVal}
                          onChange={(e) => setDesignerVal(e.target.value)}
                          placeholder="e.g. John Doe"
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
                        />
                      </div>
                      {/* Assign Staff */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Assign Printing Press Operator</label>
                        <input 
                          type="text" 
                          value={staffVal}
                          onChange={(e) => setStaffVal(e.target.value)}
                          placeholder="e.g. Press Group C"
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Change Status */}
                      <div className="md:col-span-1">
                        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Pipeline Phase</label>
                        <select 
                          value={statusVal}
                          onChange={(e) => setStatusVal(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Artwork Review">Artwork Review</option>
                          <option value="Approved">Approved</option>
                          <option value="Printing">Printing</option>
                          <option value="Quality Check">Quality Check</option>
                          <option value="Packaging">Packaging</option>
                          <option value="Out For Delivery">Out For Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      {/* Comments */}
                      <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Timeline comments / Audit Notes</label>
                        <input 
                          type="text" 
                          value={commentVal}
                          onChange={(e) => setCommentVal(e.target.value)}
                          placeholder="E.g., plates created, files match print parameters..."
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={updating}
                      className="btn-primary py-2.5 px-6 text-xs"
                    >
                      {updating ? 'Saving Audit details...' : 'Save Operations Details'}
                    </button>
                  </form>
                </div>

              </div>
            ) : (
              <div className="p-16 text-center text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
                Select an order from the processing list to manage.
              </div>
            )}
          </div>

        </div>
      )}

      {/* Invoice PDF Print Modal */}
      {showInvoice && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-2xl w-full rounded-3xl p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in scale-in duration-200">
            <button 
              onClick={() => setShowInvoice(false)}
              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-800 dark:hover:text-white rounded-lg"
            >
              <X size={18} />
            </button>

            {/* Print Area */}
            <div id="invoice-print-area" className="p-4 text-slate-800 dark:text-slate-100 font-poppins space-y-6">
              {/* Header */}
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-extrabold text-primary-500 tracking-tight">PRINTARCUS INVOICE</h2>
                  <span className="text-xs text-slate-400 block mt-1">From Concept to Creation</span>
                </div>
                <div className="text-right text-xs">
                  <span className="font-bold block text-slate-900 dark:text-white">Invoice No: INV-{selectedOrder.orderId}</span>
                  <span className="block text-slate-400 mt-1">Date: {new Date(selectedOrder.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-850" />

              {/* Billed To / From */}
              <div className="grid grid-cols-2 gap-8 text-xs">
                <div>
                  <span className="text-slate-400 font-bold block uppercase mb-1">Billed To</span>
                  <strong className="text-slate-900 dark:text-white text-sm">{selectedOrder.customerName}</strong>
                  <p className="text-slate-500 mt-1 leading-relaxed">{selectedOrder.deliveryAddress}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 font-bold block uppercase mb-1">Supplier Facility</span>
                  <strong className="text-slate-900 dark:text-white text-sm">PrintArcus Hub</strong>
                  <p className="text-slate-500 mt-1 leading-relaxed">
                    # 16-65/1, Kapu veedhi, Srungavarapukota, Vizianagaram, AP, India - 535145
                  </p>
                </div>
              </div>

              {/* Item Specifications table */}
              <table className="w-full text-left text-xs border-collapse border border-slate-200 dark:border-slate-850 rounded-xl overflow-hidden mt-6">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-850/50 border-b border-slate-200 dark:border-slate-850 text-slate-655 font-bold">
                    <th className="p-3">Product Item</th>
                    <th className="p-3">Print Specifications</th>
                    <th className="p-3 text-right">Qty</th>
                    <th className="p-3 text-right">Net Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  <tr>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{selectedOrder.productName}</td>
                    <td className="p-3 text-slate-500 leading-relaxed">
                      Size: {selectedOrder.productSpec.size}<br />
                      Material: {selectedOrder.productSpec.material}<br />
                      Weight: {selectedOrder.productSpec.gsm} GSM<br />
                      Finish: {selectedOrder.productSpec.finish}
                    </td>
                    <td className="p-3 text-right font-medium">{selectedOrder.quantity} pcs</td>
                    <td className="p-3 text-right font-bold text-slate-900 dark:text-white">
                      ${(selectedOrder.priceDetails.baseCost + selectedOrder.priceDetails.customizations).toFixed(2)}
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Summary calculations */}
              <div className="w-full flex justify-end">
                <div className="w-64 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Quantity Subtotal</span>
                    <span>${(selectedOrder.priceDetails.total - selectedOrder.priceDetails.gst - selectedOrder.priceDetails.shipping).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>GST (18%)</span>
                    <span>${selectedOrder.priceDetails.gst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Shipping</span>
                    <span>{selectedOrder.priceDetails.shipping === 0 ? 'FREE' : `$${selectedOrder.priceDetails.shipping.toFixed(2)}`}</span>
                  </div>
                  <hr className="border-slate-100 dark:border-slate-850 my-2" />
                  <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white">
                    <span>Grand Total Paid</span>
                    <span className="text-primary-500 dark:text-accent">${selectedOrder.priceDetails.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Print Action button */}
            <div className="flex justify-end gap-3 mt-8 border-t border-slate-100 dark:border-slate-850 pt-4">
              <button 
                onClick={() => setShowInvoice(false)}
                className="py-2 px-4 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:bg-slate-100 text-xs"
              >
                Close Window
              </button>
              <button 
                onClick={() => {
                  window.print();
                }}
                className="btn-primary py-2 px-6 text-xs flex items-center gap-1.5"
              >
                <Download size={14} />
                Print / Save PDF
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminOrders;
