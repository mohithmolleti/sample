import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Clock, FileDown, CheckCircle2, ChevronLeft, MapPin, Printer, HelpCircle } from 'lucide-react';

const OrderTracking = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await api.get(`/orders/${id}`);
        setOrder(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const allStatuses = [
    'Pending',
    'Artwork Review',
    'Approved',
    'Printing',
    'Quality Check',
    'Packaging',
    'Out For Delivery',
    'Delivered'
  ];

  const getStatusStepIndex = (status) => {
    return allStatuses.indexOf(status);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 rounded bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
          <div className="h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center p-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-premium">
        <h3 className="font-bold text-lg dark:text-white">Order not found</h3>
        <p className="text-xs text-slate-500 mt-2">The order ID provided could not be loaded. It might have been deleted.</p>
        <Link to="/dashboard" className="btn-primary inline-flex mt-6 text-xs">Back to Workspace</Link>
      </div>
    );
  }

  const currentIdx = getStatusStepIndex(order.currentStatus);
  const isCancelled = order.currentStatus === 'Cancelled';

  // API base URL for downloading files
  const apiBase = import.meta.env.VITE_API_URL || 'http://13.62.226.178:5000';

  return (
    <div className="space-y-8">
      {/* Header breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/dashboard" className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-slate-500">
            <ChevronLeft size={16} />
          </Link>
          <div>
            <span className="text-[10px] text-slate-450 dark:text-slate-500 uppercase tracking-widest font-bold">Print Order Tracking</span>
            <h1 className="text-xl font-bold dark:text-white flex items-center gap-2 mt-0.5">
              Order ID: {order.orderId}
              {isCancelled && <span className="bg-red-100 text-red-700 text-[9px] font-bold px-2 py-0.5 rounded-full dark:bg-red-950/20 dark:text-red-400">Cancelled</span>}
            </h1>
          </div>
        </div>

        {order.artworkFile && (
          <a 
            href={`${apiBase}${order.artworkFile.filepath}`} 
            download 
            target="_blank"
            rel="noreferrer"
            className="btn-secondary text-xs flex items-center gap-2 py-2.5 px-4"
          >
            <FileDown size={14} />
            Download Original Artwork
          </a>
        )}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Animated Tracking Timeline */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white font-poppins mb-2">Production Tracking Timeline</h3>
          
          {isCancelled ? (
            <div className="p-8 border border-red-200 dark:border-red-950/30 rounded-2xl bg-red-50/50 dark:bg-red-950/10 flex items-start gap-4">
              <CheckCircle2 size={24} className="text-red-500 shrink-0" />
              <div>
                <h4 className="font-bold text-red-800 dark:text-red-400 text-sm">Order Cancelled</h4>
                <p className="text-xs text-red-650 dark:text-red-400/80 leading-relaxed mt-1">
                  This order was cancelled by the administration or at your request. No production processes will execute.
                </p>
                <span className="block text-[10px] text-slate-400 mt-4">
                  Cancelled Date: {new Date(order.updatedAt).toLocaleDateString([], { dateStyle: 'medium' })}
                </span>
              </div>
            </div>
          ) : (
            <div className="relative pl-8 space-y-8 border-l border-slate-200 dark:border-slate-800 ml-3">
              {allStatuses.map((status, idx) => {
                const isCompleted = idx < currentIdx;
                const isActive = idx === currentIdx;
                const isUpcoming = idx > currentIdx;

                // Find matching log in timeline history
                const timelineLog = order.trackingTimeline?.find(item => item.status === status);

                return (
                  <div key={status} className="relative">
                    {/* Circle Indicator */}
                    <div className={`absolute -left-11 top-0.5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all ${
                      isCompleted 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : isActive 
                        ? 'bg-white dark:bg-slate-900 border-primary text-primary animate-pulse' 
                        : 'bg-slate-100 dark:bg-slate-850 border-slate-200 dark:border-slate-800 text-slate-400'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle2 size={12} fill="currentColor" className="text-green-500" />
                      ) : (
                        <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-primary' : 'bg-slate-400'}`}></div>
                      )}
                    </div>

                    {/* Step Content */}
                    <div>
                      <div className="flex justify-between items-center gap-4">
                        <h4 className={`font-bold text-sm ${isActive ? 'text-primary' : isCompleted ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                          {status}
                        </h4>
                        {timelineLog && (
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(timelineLog.updatedAt).toLocaleDateString([], { dateStyle: 'medium' })}
                          </span>
                        )}
                      </div>

                      {isActive ? (
                        <div className="bg-primary-100/30 border border-primary-200/50 p-4 rounded-2xl mt-3 dark:bg-primary-950/10 dark:border-primary-900/30">
                          <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-semibold">
                            {timelineLog?.comments || `Currently in progress. Please check back for updates.`}
                          </p>
                        </div>
                      ) : timelineLog ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 pl-1 leading-relaxed">
                          {timelineLog.comments}
                        </p>
                      ) : (
                        <p className="text-xs text-slate-400 dark:text-slate-600 mt-1 pl-1 leading-relaxed">
                          Awaiting previous pipeline steps.
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Spec Sheet Summary */}
        <div className="space-y-6">
          {/* Specs Sheet */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium space-y-6">
            <h3 className="font-bold text-base text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Printer size={16} className="text-primary-500" />
              Spec Sheet Specifications
            </h3>

            <div className="space-y-3.5 text-xs text-slate-600 dark:text-slate-400">
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Print Product</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.productName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Size Aspect</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.productSpec.size || 'Standard'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Material Stock</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.productSpec.material || 'Linen Paper'}</span>
              </div>
              {order.productSpec.gsm && (
                <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                  <span>Paper Weight</span>
                  <span className="font-bold text-slate-900 dark:text-white">{order.productSpec.gsm} GSM</span>
                </div>
              )}
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Surface Finish</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.productSpec.finish || 'Matte'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Press Method</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.productSpec.printingType || 'Digital Offset'}</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Order Volume</span>
                <span className="font-bold text-slate-900 dark:text-white">{order.quantity} units</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
                <span>Expected Dispatch</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {new Date(order.expectedDeliveryDate).toLocaleDateString([], { dateStyle: 'medium' })}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin size={16} className="text-primary-500" />
              Delivery Details
            </h3>
            <p className="text-xs text-slate-650 dark:text-slate-400 leading-relaxed font-medium">
              {order.deliveryAddress}
            </p>
          </div>

          {/* Cost Sheet */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-850 shadow-xl space-y-4">
            <h3 className="font-bold text-sm text-white">Purchase Cost Sheet</h3>
            <div className="space-y-2 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Print + Custom Specs</span>
                <span>${(order.priceDetails.baseCost + order.priceDetails.customizations).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Volume Factor ({order.quantity} units)</span>
                <span>x{(order.priceDetails.total / (order.priceDetails.baseCost + order.priceDetails.customizations + order.priceDetails.gst + order.priceDetails.shipping) || 1).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>${order.priceDetails.gst.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span>{order.priceDetails.shipping === 0 ? 'FREE' : `$${order.priceDetails.shipping.toFixed(2)}`}</span>
              </div>
              <hr className="border-slate-800 my-2" />
              <div className="flex justify-between text-white font-bold text-sm">
                <span>Total Amount Paid</span>
                <span className="text-accent">${order.priceDetails.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default OrderTracking;
