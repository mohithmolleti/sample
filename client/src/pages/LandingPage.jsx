import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import { 
  Printer, 
  Layers, 
  TrendingUp, 
  ShieldCheck, 
  Clock, 
  ChevronRight, 
  HelpCircle,
  Truck,
  Award,
  Zap
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  
  // Interactive Price Estimator State
  const [estProduct, setEstProduct] = useState('');
  const [estSize, setEstSize] = useState('');
  const [estMaterial, setEstMaterial] = useState('');
  const [estQuantity, setEstQuantity] = useState(100);
  const [estTotal, setEstTotal] = useState(null);

  useEffect(() => {
    // Load products
    api.get('/products')
      .then(res => {
        setProducts(res.data);
        if (res.data.length > 0) {
          const first = res.data[0];
          setEstProduct(first._id);
          setEstSize(first.sizes?.[0] || '');
          setEstMaterial(first.materials?.[0] || '');
        }
      })
      .catch(err => console.error(err));
  }, []);

  // Update calculator when selections change
  useEffect(() => {
    if (!estProduct || !estQuantity) return;
    const selectedProd = products.find(p => p._id === estProduct);
    if (!selectedProd) return;

    // Calculate approximate cost locally for responsiveness
    let cost = selectedProd.basePrice;
    if (estSize && estSize.includes('Medium')) cost += 5;
    if (estSize && (estSize.includes('Large') || estSize.includes('Wide') || estSize.includes('A1'))) cost += 15;
    if (estMaterial && estMaterial.toLowerCase().includes('premium')) cost += 8;
    if (estMaterial && estMaterial.toLowerCase().includes('canvas')) cost += 12;

    let discount = 1.0;
    if (estQuantity >= 1000) discount = 0.65;
    else if (estQuantity >= 200) discount = 0.80;
    else if (estQuantity >= 50) discount = 0.90;

    const subtotal = cost * estQuantity * discount;
    const gst = subtotal * 0.18;
    const shipping = subtotal > 150 ? 0 : 15;
    setEstTotal((subtotal + gst + shipping).toFixed(2));
  }, [estProduct, estSize, estMaterial, estQuantity, products]);

  const faqs = [
    { q: 'What file formats do you accept for custom artwork?', a: 'We accept PDF, PNG, JPEG, SVG, PSD, and AI files. Vector formats (PDF, SVG, AI) are highly recommended for the crispest print quality. Maximum upload size is 50MB.' },
    { q: 'How does the quote verification process work?', a: 'Once you submit a custom quote request, our expert design coordinators review your specs and artwork files within 2 hours. We will update the status, and you will receive an estimated quote invoice that you can review and approve directly in your portal.' },
    { q: 'Can I request a printed proof before full production?', a: 'Yes. In your order instructions, you can request a PDF proof or a physical press proof (additional charges apply) for quality sign-off before printing.' },
    { q: 'What are your estimated shipping and turnaround times?', a: 'Standard delivery is 3-5 business days. Express shipping (1-2 business days) is available at checkout. Banners and custom apparel may take 5-7 days depending on quantity.' }
  ];

  return (
    <div className="bg-grid-pattern min-h-screen">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:py-32 overflow-hidden flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary border border-primary-200/50 dark:border-primary-800/30 text-xs font-semibold mb-6 dark:text-primary-300"
          >
            <Zap size={14} className="text-accent" />
            Next-Gen Cloud Printing Management
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-tight"
          >
            From Concept to Creation <br />
            <span className="text-primary-500 bg-clip-text">Customized Printing Solutions</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-6 text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto"
          >
            PrintArcus is the enterprise-grade dashboard for order tracking, pricing estimations, customized design approvals, and premium print product fulfillment.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-10 flex flex-wrap justify-center gap-4"
          >
            <Link to="/register" className="btn-primary px-8 py-3.5 text-base hover-lift">
              Place an Order
              <ChevronRight size={18} />
            </Link>
            <Link to="/services" className="btn-secondary px-8 py-3.5 text-base hover-lift">
              Explore Services
            </Link>
            <Link to="/login" className="px-6 py-3.5 text-slate-600 dark:text-slate-300 hover:text-primary font-semibold transition-colors">
              Track Order
            </Link>
          </motion.div>
        </div>

        {/* Decorative blur elements */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-100 dark:bg-primary-950/20 rounded-full filter blur-[100px] pointer-events-none opacity-60"></div>
        <div className="absolute bottom-10 right-1/4 w-96 h-96 bg-accent/10 rounded-full filter blur-[100px] pointer-events-none opacity-55"></div>
      </section>

      {/* Statistics Row */}
      <section id="stats" className="py-12 border-y border-slate-200/60 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <span className="block text-3xl md:text-4xl font-extrabold text-primary-500">50K+</span>
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Orders Processed</span>
          </div>
          <div>
            <span className="block text-3xl md:text-4xl font-extrabold text-primary-500">99.8%</span>
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Quality Rating</span>
          </div>
          <div>
            <span className="block text-3xl md:text-4xl font-extrabold text-primary-500">2 Hr</span>
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Design Coordinator Review</span>
          </div>
          <div>
            <span className="block text-3xl md:text-4xl font-extrabold text-primary-500">24/7</span>
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">Production Cycles</span>
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Commercial Printing Specialties
          </h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
            Industrial-grade prints crafted with premium material finishes. Browse our standard options.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.slice(0, 3).map((product) => (
            <div key={product._id} className="glass rounded-2xl overflow-hidden hover-lift shadow-premium hover:shadow-premium-hover flex flex-col h-full bg-white/70 dark:bg-slate-900/60">
              <div className="h-48 overflow-hidden relative">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                <span className="absolute top-4 left-4 bg-primary text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                  {product.category}
                </span>
              </div>
              <div className="p-6 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{product.name}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 line-clamp-3">{product.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">Starting price</span>
                    <span className="block font-bold text-primary dark:text-white text-lg">${product.basePrice.toFixed(2)}</span>
                  </div>
                  <Link to="/register" className="btn-primary text-xs py-2 px-4">
                    Order Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link to="/services" className="inline-flex items-center gap-1.5 font-semibold text-primary-500 hover:text-primary-600 transition-colors">
            View All Services
            <ChevronRight size={16} />
          </Link>
        </div>
      </section>

      {/* Interactive Pricing Estimator & Why Choose Us */}
      <section id="pricing" className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center relative z-10">
          
          {/* Left: Why Choose Us info */}
          <div>
            <span className="text-accent text-sm font-bold uppercase tracking-wider">Enterprise Reliability</span>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl mt-3">
              Why commercial operations choose PrintArcus
            </h2>
            <p className="mt-6 text-slate-300 leading-relaxed">
              We leverage cloud-based customization pipelines and unified staff assignment dashboards to guarantee precise quality checks at each printing step.
            </p>

            <div className="mt-8 space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-800 rounded-xl text-accent">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white">Full Design Inspection</h4>
                  <p className="text-sm text-slate-400 mt-1">Every SVG, PSD, or AI file is audited by certified designers before plating.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-800 rounded-xl text-accent">
                  <Truck size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-white">Automated Logistics</h4>
                  <p className="text-sm text-slate-400 mt-1">Real-time shipping notifications trigger as soon as the package exits packaging.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Estimator Widget */}
          <div className="bg-slate-800 border border-slate-700/60 rounded-3xl p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Printer className="text-accent" size={20} />
              Instant Pricing Calculator
            </h3>

            {products.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-sm text-slate-400">
                Initializing calculator specs...
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Product Category</label>
                  <select 
                    value={estProduct}
                    onChange={(e) => {
                      setEstProduct(e.target.value);
                      const prod = products.find(p => p._id === e.target.value);
                      setEstSize(prod?.sizes?.[0] || '');
                      setEstMaterial(prod?.materials?.[0] || '');
                    }}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                  >
                    {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Size Selection</label>
                    <select 
                      value={estSize} 
                      onChange={(e) => setEstSize(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                    >
                      {products.find(p => p._id === estProduct)?.sizes?.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Paper Stock</label>
                    <select 
                      value={estMaterial} 
                      onChange={(e) => setEstMaterial(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent"
                    >
                      {products.find(p => p._id === estProduct)?.materials?.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Quantity: {estQuantity} units</label>
                  <input 
                    type="range" 
                    min="10" 
                    max="2000" 
                    step="10"
                    value={estQuantity} 
                    onChange={(e) => setEstQuantity(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                    <span>10 units</span>
                    <span>1000 units (Bulk Discount)</span>
                    <span>2000 units</span>
                  </div>
                </div>

                <div className="bg-slate-900 p-5 rounded-2xl border border-slate-700/50 mt-6 flex justify-between items-center">
                  <div>
                    <span className="text-xs text-slate-400 font-medium">Estimated Total (incl. GST)</span>
                    <span className="block text-2xl font-black text-accent mt-0.5">${estTotal}</span>
                  </div>
                  <Link to="/register" className="btn-primary text-xs py-2.5 px-4 bg-accent hover:bg-amber-600 text-slate-950 font-bold">
                    Book Order
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-primary font-bold text-xs uppercase tracking-widest">Workflow Timeline</span>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl mt-2">
            The PrintArcus Process
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          {[
            { step: '01', title: 'Configure Spec', desc: 'Select product dimension, stock density, and quantity. Calculate estimates instantly.' },
            { step: '02', title: 'Upload Artwork', desc: 'Provide your PNG, PDF, AI or PSD templates. Our design coordinator validates compliance.' },
            { step: '03', title: 'Production & Check', desc: 'Admin assigns staff for offset/inkjet run. Prints undergo 3-tier quality control.' },
            { step: '04', title: 'Courier Delivery', desc: 'Secure packaging and direct shipping with automatic timeline tracking alerts.' }
          ].map((item, idx) => (
            <div key={idx} className="glass p-6 rounded-2xl relative bg-white/60 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800">
              <span className="text-4xl font-extrabold text-primary-200 dark:text-slate-800 block mb-4">{item.step}</span>
              <h4 className="font-bold text-slate-900 dark:text-white mb-2">{item.title}</h4>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="py-24 bg-white/40 dark:bg-slate-900/25 border-t border-slate-200/60 dark:border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Help Desk & FAQs</h2>
            <p className="text-slate-600 dark:text-slate-400 mt-3 text-sm">Have queries about file templates or custom pricing? Here are answers.</p>
          </div>

          <div className="space-y-6">
            {faqs.map((faq, idx) => (
              <div key={idx} className="glass p-6 rounded-2xl bg-white/60 dark:bg-slate-900/50">
                <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-base">
                  <HelpCircle size={18} className="text-primary-500 shrink-0" />
                  {faq.q}
                </h4>
                <p className="text-slate-600 dark:text-slate-400 mt-2 text-sm leading-relaxed pl-7">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
