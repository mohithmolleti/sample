import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { ShoppingBag, PlusCircle, Pencil, Trash2, CheckCircle2, AlertTriangle, Eye, X } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    basePrice: '',
    estimatedDelivery: '3-5 Business Days',
    image: '',
    category: 'Stationery',
    sizes: '',
    materials: '',
    gsmOptions: '',
    finishes: '',
    printingTypes: ''
  });

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      description: '',
      basePrice: '',
      estimatedDelivery: '3-5 Business Days',
      image: '',
      category: 'Stationery',
      sizes: 'Standard (3.5" x 2.0"), Square (2.5" x 2.5")',
      materials: 'Standard Cardstock, Premium Linen',
      gsmOptions: '300, 350, 400',
      finishes: 'Matte, Glossy',
      printingTypes: 'Digital Offset, Screen Printing'
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditingId(p._id);
    setFormData({
      name: p.name,
      description: p.description,
      basePrice: p.basePrice.toString(),
      estimatedDelivery: p.estimatedDelivery,
      image: p.image,
      category: p.category,
      sizes: p.sizes?.join(', ') || '',
      materials: p.materials?.join(', ') || '',
      gsmOptions: p.gsmOptions?.join(', ') || '',
      finishes: p.finishes?.join(', ') || '',
      printingTypes: p.printingTypes?.join(', ') || ''
    });
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Prepare arrays from comma-separated input values
    const preparedData = {
      ...formData,
      basePrice: parseFloat(formData.basePrice),
      sizes: formData.sizes.split(',').map(s => s.trim()).filter(Boolean),
      materials: formData.materials.split(',').map(m => m.trim()).filter(Boolean),
      gsmOptions: formData.gsmOptions.split(',').map(g => parseInt(g.trim())).filter(g => !isNaN(g)),
      finishes: formData.finishes.split(',').map(f => f.trim()).filter(Boolean),
      printingTypes: formData.printingTypes.split(',').map(p => p.trim()).filter(Boolean)
    };

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, preparedData);
        alert('Product updated successfully.');
      } else {
        await api.post('/products', preparedData);
        alert('Product added to catalog.');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error processing product.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product? Orders referencing this product will still remain in history.')) return;
    try {
      await api.delete(`/products/${id}`);
      alert('Product deleted successfully.');
      fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to delete product.');
    }
  };

  const handleToggleActive = async (product) => {
    try {
      await api.put(`/products/${product._id}`, { isActive: !product.isActive });
      setProducts(prev => 
        prev.map(p => p._id === product._id ? { ...p, isActive: !product.isActive } : p)
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight dark:text-white">Print Catalog Manager</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-poppins">Add standard print items, adjust base prices, set production sizes, and modify density options.</p>
        </div>

        <button 
          onClick={handleOpenAdd}
          className="btn-primary text-xs flex items-center gap-2 py-2.5 px-4"
        >
          <PlusCircle size={14} />
          Add Catalog Item
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map(i => <div key={i} className="h-96 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"></div>)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p) => (
            <div 
              key={p._id}
              className={`bg-white dark:bg-slate-900 border rounded-3xl overflow-hidden shadow-premium flex flex-col justify-between ${
                !p.isActive ? 'border-slate-200/50 opacity-60 dark:border-slate-800' : 'border-slate-200/60 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="h-44 overflow-hidden relative bg-slate-100 dark:bg-slate-850">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1561070791-26c113006238?w=400&q=80'; }} />
                  <span className="absolute top-3 left-3 bg-primary text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {p.category}
                  </span>
                  
                  {/* Status Toggle Switch Overlay */}
                  <button 
                    onClick={() => handleToggleActive(p)}
                    className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${
                      p.isActive 
                        ? 'bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400' 
                        : 'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Disabled'}
                  </button>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-tight">{p.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">{p.description}</p>
                  
                  <div className="text-[10px] space-y-1 pt-2 text-slate-450 dark:text-slate-400">
                    <p><strong className="text-slate-700 dark:text-slate-350">Sizes:</strong> {p.sizes?.join(', ') || 'N/A'}</p>
                    <p><strong className="text-slate-700 dark:text-slate-350">Paper Stock:</strong> {p.materials?.join(', ') || 'N/A'}</p>
                    <p><strong className="text-slate-700 dark:text-slate-350">Weight Options:</strong> {p.gsmOptions?.join(', ') || 'N/A'} GSM</p>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 mt-4 border-t border-slate-100 dark:border-slate-850">
                <div className="flex justify-between items-center mb-4 pt-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Base Price</span>
                    <strong className="text-sm font-bold text-slate-900 dark:text-white">${p.basePrice.toFixed(2)}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-medium">Turnaround</span>
                    <strong className="font-semibold text-slate-700 dark:text-slate-300">{p.estimatedDelivery}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button 
                    onClick={() => handleOpenEdit(p)}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Pencil size={12} />
                    Edit Item
                  </button>
                  <button 
                    onClick={() => handleDelete(p._id)}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-red-150 text-red-500 hover:bg-red-50 dark:border-red-950/20"
                  >
                    <Trash2 size={12} />
                    Delete Item
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleFormSubmit} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-w-xl w-full rounded-3xl p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-in scale-in duration-200">
            <button 
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-500 hover:text-slate-800 dark:hover:text-white rounded-lg"
            >
              <X size={18} />
            </button>

            <h3 className="text-lg font-bold border-b border-slate-100 dark:border-slate-800 pb-3 mb-5 dark:text-white">
              {editingId ? 'Edit Catalog Product' : 'Add New Print Product'}
            </h3>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Product Name</label>
                  <input 
                    type="text" 
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Invitation Cards"
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Category</label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-2.5 focus:outline-none focus:border-primary dark:text-white"
                  >
                    <option value="Stationery">Stationery</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Signage">Signage</option>
                    <option value="Apparel">Apparel</option>
                    <option value="Gifts">Gifts</option>
                    <option value="Corporate">Corporate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Base Price ($)</label>
                  <input 
                    type="number" 
                    required
                    step="0.01"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                    placeholder="e.g. 15.00"
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Production Turnaround</label>
                  <input 
                    type="text" 
                    required
                    value={formData.estimatedDelivery}
                    onChange={(e) => setFormData({ ...formData, estimatedDelivery: e.target.value })}
                    placeholder="e.g. 3-5 Business Days"
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Description</label>
                <textarea 
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarize product spec properties..."
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary dark:text-white resize-none"
                ></textarea>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Product Cover Image URL</label>
                <input 
                  type="text" 
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary dark:text-white"
                />
              </div>

              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-2 mt-4">Spec Variations (Comma Separated)</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase mb-1">Available Sizes</label>
                    <input 
                      type="text" 
                      value={formData.sizes}
                      onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                      placeholder="Standard (3.5x2), Square (2.5x2.5)"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase mb-1">Materials / Cardstock</label>
                    <input 
                      type="text" 
                      value={formData.materials}
                      onChange={(e) => setFormData({ ...formData, materials: e.target.value })}
                      placeholder="Linen, Standard Cover, Kraft"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase mb-1">GSM Weights (numbers)</label>
                    <input 
                      type="text" 
                      value={formData.gsmOptions}
                      onChange={(e) => setFormData({ ...formData, gsmOptions: e.target.value })}
                      placeholder="300, 350, 400"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase mb-1">Finishes</label>
                    <input 
                      type="text" 
                      value={formData.finishes}
                      onChange={(e) => setFormData({ ...formData, finishes: e.target.value })}
                      placeholder="Matte, Glossy, UV"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-500 uppercase mb-1">Printing Press Types</label>
                    <input 
                      type="text" 
                      value={formData.printingTypes}
                      onChange={(e) => setFormData({ ...formData, printingTypes: e.target.value })}
                      placeholder="Digital Offset, Letterpress"
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 focus:outline-none dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 border-t border-slate-100 dark:border-slate-850 pt-4">
              <button 
                type="button"
                onClick={() => setShowModal(false)}
                className="py-2 px-4 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:bg-slate-100 text-xs"
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="btn-primary py-2 px-6 text-xs"
              >
                {editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};

export default AdminProducts;
