import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Upload, FileText, CheckCircle, Calculator, Info, AlertTriangle, ShieldCheck } from 'lucide-react';

const PlaceOrder = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [specs, setSpecs] = useState({
    productId: '',
    size: '',
    material: '',
    gsm: '',
    finish: '',
    printingType: '',
    quantity: 100,
    specialInstructions: '',
    deliveryAddress: user?.address || ''
  });

  const [artworkFile, setArtworkFile] = useState(null);
  const [fileProgress, setFileProgress] = useState(0);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [formError, setFormError] = useState('');

  // Cost breakdown state
  const [costs, setCosts] = useState({
    baseCost: 0,
    customizations: 0,
    gst: 0,
    shipping: 0,
    total: 0
  });

  useEffect(() => {
    // Load products
    api.get('/products')
      .then(res => {
        setProducts(res.data);
        if (res.data.length > 0) {
          const first = res.data[0];
          setSelectedProduct(first);
          setSpecs(prev => ({
            ...prev,
            productId: first._id,
            size: first.sizes?.[0] || '',
            material: first.materials?.[0] || '',
            gsm: first.gsmOptions?.[0] || '',
            finish: first.finishes?.[0] || '',
            printingType: first.printingTypes?.[0] || ''
          }));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  // Update selected product metadata
  const handleProductChange = (e) => {
    const pId = e.target.value;
    const prod = products.find(p => p._id === pId);
    setSelectedProduct(prod);
    setSpecs(prev => ({
      ...prev,
      productId: pId,
      size: prod?.sizes?.[0] || '',
      material: prod?.materials?.[0] || '',
      gsm: prod?.gsmOptions?.[0] || '',
      finish: prod?.finishes?.[0] || '',
      printingType: prod?.printingTypes?.[0] || ''
    }));
  };

  const handleSpecChange = (e) => {
    const { name, value } = e.target;
    setSpecs(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Estimate price dynamically
  useEffect(() => {
    if (!specs.productId || !specs.quantity) return;

    const fetchEstimate = async () => {
      try {
        const res = await api.post('/orders/estimate', specs);
        setCosts(res.data);
      } catch (err) {
        console.error('Pricing estimate error:', err);
      }
    };

    const timer = setTimeout(fetchEstimate, 300); // debounce API requests
    return () => clearTimeout(timer);
  }, [specs]);

  // Handle artwork file uploads
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size (50MB maximum)
    if (file.size > 50 * 1024 * 1024) {
      alert('File is too large. Maximum size allowed is 50MB.');
      return;
    }

    // Validate extension
    const allowed = ['.pdf', '.png', '.jpg', '.jpeg', '.svg', '.psd', '.ai'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    if (!allowed.includes(fileExt)) {
      alert(`Invalid format. Allowed formats: ${allowed.join(', ')}`);
      return;
    }

    setArtworkFile(file);
    setUploadingFile(true);
    setFileProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setFileProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setUploadingFile(false);
          return 100;
        }
        return prev + 20;
      });
    }, 150);
  };

  // Submit print order
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!artworkFile) {
      setFormError('Please upload an artwork design file (PDF, PNG, SVG, PSD, AI) to proceed.');
      return;
    }

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('productId', specs.productId);
      formData.append('size', specs.size);
      formData.append('material', specs.material);
      formData.append('gsm', specs.gsm);
      formData.append('finish', specs.finish);
      formData.append('printingType', specs.printingType);
      formData.append('quantity', specs.quantity);
      formData.append('specialInstructions', specs.specialInstructions);
      formData.append('deliveryAddress', specs.deliveryAddress);
      formData.append('artwork', artworkFile);

      await api.post('/orders', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      setSubmitting(false);
      alert('Order submitted successfully! Your order has entered the review pipeline.');
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setSubmitting(false);
      setFormError(err.response?.data?.message || 'Error submitting order. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 rounded bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 h-[500px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></div>
          <div className="h-[500px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black tracking-tight dark:text-white">Place Print Order</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Configure your product, specify material options, upload art files, and submit.</p>
      </div>

      {formError && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-4 rounded-2xl flex items-center gap-3 text-red-655 dark:text-red-400 text-xs">
          <AlertTriangle size={16} className="shrink-0 text-red-500" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Specifications Configurator (Left) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
            <h3 className="text-lg font-bold border-b border-slate-100 dark:border-slate-800 pb-3 text-slate-900 dark:text-white">Product & Dimensions</h3>
            
            {/* Choose Product */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Select Print Product</label>
              <select 
                name="productId"
                value={specs.productId}
                onChange={handleProductChange}
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
              >
                {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
              </select>
            </div>

            {selectedProduct && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Size Selection */}
                {selectedProduct.sizes?.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Size / Aspect</label>
                    <select 
                      name="size"
                      value={specs.size}
                      onChange={handleSpecChange}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    >
                      {selectedProduct.sizes.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                )}

                {/* Material Selection */}
                {selectedProduct.materials?.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Paper Stock / Material</label>
                    <select 
                      name="material"
                      value={specs.material}
                      onChange={handleSpecChange}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    >
                      {selectedProduct.materials.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>
                )}
              </div>
            )}

            {selectedProduct && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* GSM Selection */}
                {selectedProduct.gsmOptions?.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Paper Weight (GSM)</label>
                    <select 
                      name="gsm"
                      value={specs.gsm}
                      onChange={handleSpecChange}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    >
                      {selectedProduct.gsmOptions.map(g => <option key={g} value={g}>{g} GSM</option>)}
                    </select>
                  </div>
                )}

                {/* Finish Selection */}
                {selectedProduct.finishes?.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Surface Finish</label>
                    <select 
                      name="finish"
                      value={specs.finish}
                      onChange={handleSpecChange}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    >
                      {selectedProduct.finishes.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                )}

                {/* Printing Type */}
                {selectedProduct.printingTypes?.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Press Type</label>
                    <select 
                      name="printingType"
                      value={specs.printingType}
                      onChange={handleSpecChange}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                    >
                      {selectedProduct.printingTypes.map(pt => <option key={pt} value={pt}>{pt}</option>)}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Quantity */}
              <div className="md:col-span-1">
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Quantity (units)</label>
                <input 
                  type="number"
                  name="quantity"
                  required
                  min="1"
                  value={specs.quantity}
                  onChange={(e) => setSpecs({ ...specs, quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                />
              </div>

              {/* Delivery Address */}
              <div className="md:col-span-2">
                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Shipping Destination</label>
                <input 
                  type="text"
                  name="deliveryAddress"
                  required
                  value={specs.deliveryAddress}
                  onChange={handleSpecChange}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Special Press/Packing Instructions</label>
              <textarea 
                name="specialInstructions"
                rows="3"
                value={specs.specialInstructions}
                onChange={handleSpecChange}
                placeholder="E.g., wrap in packets of 50, deliver in cardboard box..."
                className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary dark:text-white resize-none"
              ></textarea>
            </div>
          </div>

          {/* Artwork File Upload Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-premium space-y-4">
            <h3 className="text-lg font-bold border-b border-slate-100 dark:border-slate-800 pb-3 text-slate-900 dark:text-white">Design & Artwork</h3>
            
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-primary rounded-2xl p-8 text-center cursor-pointer transition-all bg-slate-50 dark:bg-slate-850/30"
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.png,.jpg,.jpeg,.svg,.psd,.ai"
              />
              <Upload size={32} className="mx-auto text-slate-400 mb-3" />
              <h4 className="font-bold text-sm text-slate-700 dark:text-slate-350">Drag & drop or Click to upload</h4>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">PDF, PNG, JPEG, SVG, PSD, or AI. Max file size: 50MB</p>
            </div>

            {artworkFile && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850/40 flex items-center justify-between">
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileText size={24} className="text-primary-500 shrink-0" />
                  <div className="overflow-hidden">
                    <span className="block text-xs font-bold text-slate-800 dark:text-white truncate">{artworkFile.name}</span>
                    <span className="text-[10px] text-slate-400">{(artworkFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {uploadingFile ? (
                    <div className="w-16 bg-slate-200 rounded-full h-1.5 dark:bg-slate-700">
                      <div className="bg-primary h-1.5 rounded-full" style={{ width: `${fileProgress}%` }}></div>
                    </div>
                  ) : (
                    <span className="text-[10px] bg-green-150 text-green-700 font-bold px-2 py-0.5 rounded-full flex items-center gap-1 dark:bg-green-950/20">
                      <CheckCircle size={10} /> Loaded
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pricing & Summary (Right Panel) */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 border border-slate-800 shadow-xl space-y-6">
            <h3 className="text-lg font-bold border-b border-slate-800 pb-3 flex items-center gap-2">
              <Calculator size={18} className="text-accent" />
              Pricing breakdown
            </h3>

            <div className="space-y-3.5 text-xs text-slate-350">
              <div className="flex justify-between">
                <span>Product Base Cost</span>
                <span className="font-bold text-white">${costs.baseCost?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Custom Spec Additions</span>
                <span className="font-bold text-white">${costs.customizations?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Quantity Volume Multiplier</span>
                <span className="font-bold text-white">x{specs.quantity}</span>
              </div>
              {specs.quantity >= 50 && (
                <div className="flex justify-between text-green-400">
                  <span>Bulk Discount Factor</span>
                  <span className="font-bold">{specs.quantity >= 1000 ? '35% off' : specs.quantity >= 200 ? '20% off' : '10% off'}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST / Print Sales Tax (18%)</span>
                <span className="font-bold text-white">${costs.gst?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping & Handling</span>
                <span className="font-bold text-white">
                  {costs.shipping === 0 ? <strong className="text-green-400">FREE</strong> : `$${costs.shipping?.toFixed(2)}`}
                </span>
              </div>
              
              <hr className="border-slate-800 my-4" />

              <div className="flex justify-between text-sm text-white">
                <span className="font-semibold">Estimated Net Cost</span>
                <span className="text-2xl font-black text-accent">${costs.total?.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 flex gap-3 text-[10px] text-slate-400 border border-slate-700/50">
              <Info size={16} className="text-accent shrink-0 mt-0.5" />
              <p className="leading-relaxed">This is an estimated price invoice. Final design approval is subject to file check compliance.</p>
            </div>

            <button 
              type="submit"
              disabled={submitting || uploadingFile}
              className="btn-primary w-full py-3.5 bg-accent hover:bg-amber-600 text-slate-950 font-bold hover:scale-100 active:scale-95 transition-all text-xs"
            >
              {submitting ? 'Submitting Order Specs...' : 'Submit Order & Pay'}
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl p-6 shadow-premium flex gap-3.5 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck size={28} className="text-primary-500 shrink-0 mt-0.5" />
            <p className="leading-relaxed">Our platform operates under industry standard security parameters. All payment gateways are PCI-DSS compliant.</p>
          </div>
        </div>

      </form>
    </div>
  );
};

export default PlaceOrder;
