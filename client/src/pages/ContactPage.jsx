import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from 'lucide-react';

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.message) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setFormData({ name: '', email: '', message: '' });
      }, 5000);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white">Get in Touch</h1>
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            Have questions about custom printing orders, volume pricing, or special materials? Let us know.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-16">
          {/* Left Column: Form */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-8 shadow-premium">
            <h3 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">Send Us a Message</h3>
            
            {submitted ? (
              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 p-6 rounded-2xl flex items-center gap-4 text-emerald-800 dark:text-emerald-300">
                <CheckCircle size={28} className="shrink-0 text-emerald-500" />
                <div>
                  <h4 className="font-bold">Inquiry Sent Successfully</h4>
                  <p className="text-sm mt-1">Thank you. One of our printing design coordinators will reach out shortly.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Your Name</label>
                    <input 
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Mohith Kumar"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Email Address</label>
                    <input 
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="printarcus@gmail.com"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Message</label>
                  <textarea 
                    rows="5"
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Hello, I would like to request an inspection check on my design template before I order 500 brochures..."
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white resize-none"
                  ></textarea>
                </div>
                <button type="submit" className="btn-primary w-full md:w-auto py-3 px-8 text-sm">
                  Send Inquiry
                  <Send size={14} />
                </button>
              </form>
            )}
          </div>

          {/* Right Column: Contact Details */}
          <div className="space-y-6">
            
            {/* Quick Stats */}
            <div className="bg-slate-900 text-white rounded-3xl p-8 border border-slate-800 shadow-xl">
              <h3 className="text-lg font-bold mb-6">Contact Channels</h3>
              
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <Phone size={18} className="text-accent mt-1" />
                  <div>
                    <span className="block text-xs text-slate-400">Mobile Phone</span>
                    <a href="tel:+919014247180" className="font-bold text-white hover:text-accent transition-colors">+91 9014247180</a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail size={18} className="text-accent mt-1" />
                  <div>
                    <span className="block text-xs text-slate-400">Email Address</span>
                    <a href="mailto:printarcus@gmail.com" className="font-bold text-white hover:text-accent transition-colors">printarcus@gmail.com</a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <MapPin size={18} className="text-accent mt-1" />
                  <div>
                    <span className="block text-xs text-slate-400">Head Office</span>
                    <p className="text-sm text-slate-350 leading-relaxed font-bold">
                      H.O : # 16-65/1, Kapu veedhi, Srungavarapukota, Vizianagaram, A.P - 535145
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Clock size={18} className="text-accent mt-1" />
                  <div>
                    <span className="block text-xs text-slate-400">Business Hours</span>
                    <p className="text-sm text-slate-350 font-bold">Mon - Sat: 9:00 AM - 8:00 PM</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 mt-8 pt-6 border-t border-slate-800">
                <a href="#" className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors flex items-center justify-center" aria-label="LinkedIn">
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                  </svg>
                </a>
                <a href="#" className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors flex items-center justify-center" aria-label="Instagram">
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                  </svg>
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* Map Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium">
          <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin size={20} className="text-primary-500" />
            Our Production Facility Location
          </h3>
          {/* Glassmorphic Map Placeholder */}
          <div className="h-96 rounded-2xl bg-slate-100 dark:bg-slate-850 relative overflow-hidden flex items-center justify-center border border-slate-200 dark:border-slate-800">
            <div className="absolute inset-0 bg-cover bg-center opacity-45 dark:opacity-25" style={{ backgroundImage: `url('https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/83.14,18.11,10,0/800x400?access_token=mock')` }}></div>
            
            {/* Visual fallback maps screen */}
            <div className="relative z-10 glass p-8 rounded-2xl text-center max-w-sm border border-slate-300 dark:border-slate-800">
              <MapPin size={36} className="text-red-500 mx-auto mb-3 animate-bounce" />
              <h4 className="font-bold text-slate-900 dark:text-white">PrintArcus Hub</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                Srungavarapukota (S.Kota), Vizianagaram District, Andhra Pradesh, India.
              </p>
              <span className="block text-[10px] text-slate-400 mt-4 uppercase font-bold tracking-widest">Google Maps Integration Active</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ContactPage;
