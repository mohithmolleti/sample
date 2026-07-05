import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { ShoppingBag, Clock, ArrowRight } from 'lucide-react';

const STATIC_SERVICES = [
  { name: 'Business Cards', description: 'Double-sided silk or gloss finish business cards. Sturdy paper density.', price: 15.00, delivery: '2-3 Days', img: 'https://images.unsplash.com/photo-1589030343991-69ea1433b941?w=400&q=80', category: 'Stationery' },
  { name: 'Flyers & Pamphlets', description: 'Promote events or campaigns with full-color high-impact distributions.', price: 25.00, delivery: '3-4 Days', img: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=400&q=80', category: 'Marketing' },
  { name: 'Posters', description: 'High-res large format prints. Perfect for store windows or presentations.', price: 35.00, delivery: '3-5 Days', img: 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&q=80', category: 'Marketing' },
  { name: 'Certificates', description: 'Formal recognition awards printed on high-density parchment with foil seal support.', price: 18.00, delivery: '2-3 Days', img: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=400&q=80', category: 'Stationery' },
  { name: 'Brochures', description: 'Tri-fold or bi-fold marketing materials summarizing product lines.', price: 40.00, delivery: '4-5 Days', img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80', category: 'Marketing' },
  { name: 'Invitation Cards', description: 'Elegant greeting envelopes for weddings, corporate galas, and VIP announcements.', price: 22.00, delivery: '3-4 Days', img: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=400&q=80', category: 'Stationery' },
  { name: 'ID Cards', description: 'Hard plastic PVC identification badges with magnetic strips or barcoding.', price: 5.50, delivery: '2-3 Days', img: 'https://images.unsplash.com/photo-1593005510509-d05b264f1c9c?w=400&q=80', category: 'Corporate' },
  { name: 'Event Badges', description: 'Eco-friendly laminated entry badges complete with standard matching lanyards.', price: 4.00, delivery: '2-3 Days', img: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=400&q=80', category: 'Corporate' },
  { name: 'Roll-up Banners', description: 'Pop-up banners complete with lightweight aluminum retraction framework.', price: 85.00, delivery: '4-6 Days', img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&q=80', category: 'Signage' },
  { name: 'Flex Banners', description: 'Heavy-duty weather resistant vinyl banners for outdoor scaffolding and events.', price: 95.00, delivery: '5-7 Days', img: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?w=400&q=80', category: 'Signage' },
  { name: 'Acrylic Magnets', description: 'Custom printed clear magnetic badges for metallic boards and gifts.', price: 12.00, delivery: '4-5 Days', img: 'https://images.unsplash.com/photo-1561070791-26c113006238?w=400&q=80', category: 'Gifts' },
  { name: 'Customized Gifts', description: 'Bespoke gift bundles including laser engraved pens, notebooks, and keychains.', price: 30.00, delivery: '5-7 Days', img: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&q=80', category: 'Gifts' },
  { name: 'Stickers & Labels', description: 'Glossy circle or custom die-cut vinyl stickers for retail packaging.', price: 8.00, delivery: '2-3 Days', img: 'https://images.unsplash.com/photo-1572375995501-4b0894dbe083?w=400&q=80', category: 'Stationery' },
  { name: 'T-Shirts & Apparel', description: 'Ring-spun high quality cotton garments customized with Screen or DTG methods.', price: 20.00, delivery: '5-7 Days', img: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400&q=80', category: 'Apparel' },
  { name: 'Ceramic Mugs', description: 'Sublimation glazed ceramic mugs, heat-safe and dishwasher-safe.', price: 12.50, delivery: '4-5 Days', img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400&q=80', category: 'Gifts' }
];

const ServicesPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    api.get('/products')
      .then(res => {
        // If API products are returned, we use them. If they do not cover all static ones, we blend them.
        if (res.data.length > 0) {
          setProducts(res.data);
        } else {
          setProducts(STATIC_SERVICES.map((s, idx) => ({ _id: `mock-${idx}`, ...s, basePrice: s.price, estimatedDelivery: s.delivery, image: s.img })));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        // Fallback to static services
        setProducts(STATIC_SERVICES.map((s, idx) => ({ _id: `mock-${idx}`, ...s, basePrice: s.price, estimatedDelivery: s.delivery, image: s.img })));
        setLoading(false);
      });
  }, []);

  const categories = ['All', 'Stationery', 'Marketing', 'Signage', 'Apparel', 'Gifts', 'Corporate'];

  const filteredProducts = selectedCategory === 'All'
    ? products
    : products.filter(p => p.category?.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white">Our Print Services</h1>
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            Select one of our professional print services to start building your order specs.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-white dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div 
                key={product._id} 
                className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-3xl overflow-hidden hover-lift shadow-premium flex flex-col h-full"
              >
                <div className="h-52 overflow-hidden relative bg-slate-100 dark:bg-slate-800">
                  <img 
                    src={product.image || product.img} 
                    alt={product.name} 
                    className="w-full h-full object-cover" 
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1561070791-26c113006238?w=400&q=80';
                    }}
                  />
                  <span className="absolute top-4 left-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {product.category}
                  </span>
                </div>

                <div className="p-6 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{product.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-6 mb-6">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <ShoppingBag size={14} className="text-primary-500" />
                        <span>Starts at <strong className="text-sm text-slate-800 dark:text-slate-200 font-bold">${product.basePrice?.toFixed(2)}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Clock size={14} className="text-primary-500" />
                        <span>Turnaround: <strong className="text-slate-850 dark:text-slate-200">{product.estimatedDelivery}</strong></span>
                      </div>
                    </div>

                    <Link 
                      to="/register" 
                      className="btn-primary w-full text-xs py-3 flex items-center justify-center gap-2 hover:gap-3 transition-all"
                    >
                      Configure Specifications
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ServicesPage;
