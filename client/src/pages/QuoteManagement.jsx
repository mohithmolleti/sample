import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FileText, PlusCircle, CheckCircle, HelpCircle, FileCheck, ArrowRight, AlertTriangle } from 'lucide-react';

const QuoteManagement = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // New quote form state
  const [formData, setFormData] = useState({
    productName: 'Business Cards',
    size: 'Standard (3.5" x 2.0")',
    material: 'Standard Cardstock',
    gsm: '350',
    finish: 'Matte',
    printingType: 'Digital Offset',
    quantity: 500,
    specialInstructions: ''
  });

  const [msgSuccess, setMsgSuccess] = useState('');
  const [msgError, setMsgError] = useState('');

  const fetchQuotes = async () => {
    try {
      const res = await api.get('/quotes/customer');
      setQuotes(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setMsgSuccess('');
    setMsgError('');
    setSubmitting(true);

    try {
      await api.post('/quotes', formData);
      setSubmitting(false);
      setMsgSuccess('Your custom quote request has been submitted to printing coordinators.');
      setFormData({
        productName: 'Business Cards',
        size: 'Standard (3.5" x 2.0")',
        material: 'Standard Cardstock',
        gsm: '350',
        finish: 'Matte',
        printingType: 'Digital Offset',
        quantity: 500,
        specialInstructions: ''
      });
      setShowForm(false);
      fetchQuotes();
    } catch (err) {
      setSubmitting(false);
      setMsgError(err.response?.data?.message || 'Error submitting quote request.');
    }
  };

  const handleUpdateStatus = async (quoteId, status) => {
    try {
      await api.put(`/quotes/${quoteId}`, { status });
      alert(`Quote has been marked as ${status}.`);
      fetchQuotes();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-green-900/20 dark:text-green-400">Approved</span>;
      case 'Rejected':
        return <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-red-900/20 dark:text-red-400">Rejected</span>;
      case 'Generated':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-blue-900/20 dark:text-blue-450">Quote Ready</span>;
      default:
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-amber-900/20 dark:text-amber-400">Under Review</span>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 rounded bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
        <div className="h-64 rounded-2xl bg-white dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight dark:text-white">Custom Quote Enquiries</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-poppins">Request volume estimations or special materials not listed in the catalog.</p>
        </div>

        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn-primary text-xs flex items-center gap-2 py-2.5 px-4"
        >
          <PlusCircle size={14} />
          {showForm ? 'Cancel Request' : 'New Quote Request'}
        </button>
      </div>

      {msgSuccess && (
        <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/50 p-4 rounded-2xl text-green-700 dark:text-green-455 text-xs flex items-center gap-2">
          <CheckCircle size={16} />
          <span>{msgSuccess}</span>
        </div>
      )}

      {msgError && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl text-red-750 dark:text-red-400 text-xs flex items-center gap-2">
          <AlertTriangle size={16} />
          <span>{msgError}</span>
        </div>
      )}

      {/* Quote Form */}
      {showForm && (
        <form onSubmit={handleCreateRequest} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-4 animate-in slide-in-from-top duration-250">
          <h3 className="text-base font-bold dark:text-white">Quote Request Specifications</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Print Product</label>
              <input 
                type="text" 
                required
                value={formData.productName} 
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Dimension Specs</label>
              <input 
                type="text" 
                value={formData.size} 
                onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Material / Stock Density</label>
              <input 
                type="text" 
                value={formData.material} 
                onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Paper Weight (GSM)</label>
              <input 
                type="number" 
                value={formData.gsm} 
                onChange={(e) => setFormData({ ...formData, gsm: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Surface Finish</label>
              <input 
                type="text" 
                value={formData.finish} 
                onChange={(e) => setFormData({ ...formData, finish: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Press Type</label>
              <input 
                type="text" 
                value={formData.printingType} 
                onChange={(e) => setFormData({ ...formData, printingType: e.target.value })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Quantity (pcs)</label>
              <input 
                type="number" 
                required
                min="1"
                value={formData.quantity} 
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 1 })}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Special Request Details / Notes</label>
            <textarea 
              rows="3"
              value={formData.specialInstructions}
              onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
              placeholder="Provide files details, dye cuts needed, or packaging preferences..."
              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white resize-none"
            ></textarea>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="btn-primary py-2.5 text-xs"
          >
            {submitting ? 'Submitting Quote...' : 'Submit Quote Request'}
          </button>
        </form>
      )}

      {/* Quote Listings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
        {quotes.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <FileText size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="text-sm">No custom quotes requested yet.</p>
            <button onClick={() => setShowForm(true)} className="text-primary-500 font-bold text-xs hover:underline block mt-2">Submit your first custom request</button>
          </div>
        ) : (
          <div className="space-y-6">
            {quotes.map((quote) => (
              <div 
                key={quote._id}
                className="border border-slate-100 dark:border-slate-800 rounded-2xl p-5 hover:border-primary transition-all space-y-4 bg-slate-50/50 dark:bg-slate-900"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">QUOTE ID: {quote.quoteId}</span>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white mt-0.5">{quote.productName}</h3>
                  </div>
                  <div>
                    {getStatusBadge(quote.status)}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-655 dark:text-slate-400">
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold">Specs Details</span>
                    <span className="font-medium text-slate-900 dark:text-white">{quote.productSpec.size}, {quote.productSpec.material}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold">Paper/Finish</span>
                    <span className="font-medium text-slate-900 dark:text-white">{quote.productSpec.gsm} GSM, {quote.productSpec.finish}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold">Volume</span>
                    <span className="font-medium text-slate-900 dark:text-white">{quote.quantity} pcs</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-slate-400 uppercase font-bold">Est Price Offered</span>
                    <span className="font-black text-primary-500 dark:text-accent text-sm">
                      {quote.estimatedPrice > 0 ? `$${quote.estimatedPrice.toFixed(2)}` : 'Awaiting Review'}
                    </span>
                  </div>
                </div>

                {quote.specialInstructions && (
                  <div className="text-xs border-t border-slate-100 dark:border-slate-800 pt-3 text-slate-500">
                    <strong className="text-slate-800 dark:text-slate-305">Your instructions:</strong> {quote.specialInstructions}
                  </div>
                )}

                {/* Admin notes & accept actions */}
                {quote.status === 'Generated' && (
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-2 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-primary-100/20 p-4 rounded-xl dark:bg-primary-950/10">
                    <div className="text-xs">
                      <strong className="text-primary-500 dark:text-accent font-bold block mb-1">Coordinator Response:</strong>
                      <p className="text-slate-600 dark:text-slate-400 leading-relaxed italic">{quote.adminNotes || 'We have verified your custom specifications.'}</p>
                    </div>

                    <div className="flex gap-2.5 self-end shrink-0">
                      <button 
                        onClick={() => handleUpdateStatus(quote._id, 'Rejected')}
                        className="py-1.5 px-3 rounded-lg border border-red-200 text-red-500 font-bold hover:bg-red-50 text-[10px] dark:border-red-950/20"
                      >
                        Reject Quote
                      </button>
                      <button 
                        onClick={() => handleUpdateStatus(quote._id, 'Approved')}
                        className="btn-primary py-1.5 px-4 text-[10px] font-bold"
                      >
                        Approve & Save
                      </button>
                    </div>
                  </div>
                )}

                {quote.status === 'Approved' && (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/10 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-emerald-800 dark:text-emerald-400 text-xs flex items-center gap-2">
                    <FileCheck size={16} />
                    <span>Quote Approved! This quote is verified and available for checkout placement.</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuoteManagement;
