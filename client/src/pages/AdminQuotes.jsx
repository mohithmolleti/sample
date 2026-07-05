import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { FileText, Search, User, Clipboard, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

const AdminQuotes = () => {
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState(null);
  
  // Update state
  const [priceVal, setPriceVal] = useState('');
  const [notesVal, setNotesVal] = useState('');
  const [statusVal, setStatusVal] = useState('Generated');
  const [updating, setUpdating] = useState(false);

  const fetchQuotes = async () => {
    try {
      const res = await api.get('/quotes');
      setQuotes(res.data);
      if (res.data.length > 0) {
        setSelectedQuote(res.data[0]);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, []);

  useEffect(() => {
    if (selectedQuote) {
      setPriceVal(selectedQuote.estimatedPrice?.toString() || '');
      setNotesVal(selectedQuote.adminNotes || '');
      setStatusVal(selectedQuote.status === 'Pending' ? 'Generated' : selectedQuote.status);
    }
  }, [selectedQuote]);

  const handleUpdateQuote = async (e) => {
    e.preventDefault();
    if (!selectedQuote) return;
    setUpdating(true);

    try {
      const res = await api.put(`/quotes/${selectedQuote._id}`, {
        status: statusVal,
        estimatedPrice: parseFloat(priceVal) || 0,
        adminNotes: notesVal
      });

      setUpdating(false);
      alert('Quotation reviewed and updated successfully. Customer has been notified.');
      
      // Update local state lists
      setQuotes(prev => prev.map(q => q._id === selectedQuote._id ? res.data.quote : q));
      setSelectedQuote(res.data.quote);
    } catch (err) {
      console.error(err);
      setUpdating(false);
      alert('Failed to update quote request details.');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-green-900/20 dark:text-green-400">Approved</span>;
      case 'Rejected':
        return <span className="bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-red-900/20 dark:text-red-400">Rejected</span>;
      case 'Generated':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-blue-900/20 dark:text-blue-450">Estimate Sent</span>;
      default:
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full dark:bg-amber-900/20 dark:text-amber-400">Pending Review</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight dark:text-white">Custom Quotation Reviews</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Audit bespoke printing requirements, compute design margins, issue estimates, and update statuses.</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
          <div className="lg:col-span-1 h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
          <div className="lg:col-span-2 h-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Quotes listing */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 shadow-premium max-h-[500px] overflow-y-auto space-y-2">
              <h3 className="font-bold text-xs text-slate-400 uppercase tracking-widest mb-3">Enquiry Queue</h3>
              {quotes.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">No quotation requests catalogued.</div>
              ) : (
                quotes.map((q) => (
                  <div 
                    key={q._id}
                    onClick={() => setSelectedQuote(q)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selectedQuote?._id === q._id 
                        ? 'border-primary bg-primary-100/10 dark:bg-slate-800' 
                        : 'border-slate-100 dark:border-slate-800 bg-slate-50/20 hover:bg-slate-50 dark:hover:bg-slate-850/50'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white block">{q.quoteId}</span>
                        <span className="text-[10px] text-slate-400 block truncate max-w-[130px] mt-0.5">{q.customerName}</span>
                      </div>
                      <div>
                        {getStatusBadge(q.status)}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-450 dark:text-slate-400 mt-2.5">
                      <span>{q.productName}</span>
                      <span className="font-bold">Qty: {q.quantity}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Quote specifications details and processing Form */}
          <div className="lg:col-span-2 space-y-6">
            {selectedQuote ? (
              <div className="space-y-6">
                
                {/* Specifications details */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
                  <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                    <span className="text-[10px] text-slate-400 font-bold block">ENQUIRY SPEC SHEET</span>
                    <h3 className="text-xl font-bold dark:text-white mt-0.5">{selectedQuote.quoteId} - {selectedQuote.productName}</h3>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-xs border-b border-slate-100 dark:border-slate-800 pb-5">
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Contact Person</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{selectedQuote.customerName}</span>
                      <span className="block text-[10px] text-slate-450 dark:text-slate-400 mt-0.5">{selectedQuote.customerEmail}</span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Product Specs</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedQuote.productSpec.size || 'N/A'}, {selectedQuote.productSpec.material || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Weight / Finish</span>
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {selectedQuote.productSpec.gsm ? `${selectedQuote.productSpec.gsm} GSM` : 'N/A'}, {selectedQuote.productSpec.finish || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[9px] text-slate-400 uppercase font-bold">Quantity</span>
                      <span className="font-black text-slate-900 dark:text-white">{selectedQuote.quantity} pcs</span>
                    </div>
                  </div>

                  {selectedQuote.specialInstructions && (
                    <div className="text-xs text-slate-500">
                      <strong className="text-slate-850 dark:text-slate-350">Client Special Instructions:</strong>
                      <p className="mt-1 leading-relaxed">{selectedQuote.specialInstructions}</p>
                    </div>
                  )}
                </div>

                {/* Response review Form */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Clipboard size={18} className="text-primary-500" />
                    Quotation Assessment Form
                  </h3>

                  <form onSubmit={handleUpdateQuote} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Price Estimate */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Price Estimate Offered ($)</label>
                        <input 
                          type="number" 
                          required
                          step="0.01"
                          value={priceVal}
                          onChange={(e) => setPriceVal(e.target.value)}
                          placeholder="e.g., 250.00"
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
                        />
                      </div>

                      {/* Status select */}
                      <div className="md:col-span-1">
                        <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Quote Status</label>
                        <select 
                          value={statusVal}
                          onChange={(e) => setStatusVal(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white"
                        >
                          <option value="Generated">Send Price Estimate</option>
                          <option value="Rejected">Reject Enquiry</option>
                        </select>
                      </div>
                    </div>

                    {/* Notes */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Audit Notes / Comments for Customer</label>
                      <textarea 
                        rows="3"
                        required
                        value={notesVal}
                        onChange={(e) => setNotesVal(e.target.value)}
                        placeholder="E.g., verified stock compatibility. Standard production cycles apply..."
                        className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary dark:text-white resize-none"
                      ></textarea>
                    </div>

                    <button 
                      type="submit" 
                      disabled={updating}
                      className="btn-primary py-2.5 px-6 text-xs"
                    >
                      {updating ? 'Sending assessment...' : 'Submit Assessment Response'}
                    </button>
                  </form>
                </div>

              </div>
            ) : (
              <div className="p-16 text-center text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
                Select a custom enquiry from the list to assess.
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
};

export default AdminQuotes;
