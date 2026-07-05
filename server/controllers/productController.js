const Product = require('../models/Product');

// Predefined seed products for PrintArcus
const SEED_PRODUCTS = [
  {
    name: 'Business Cards',
    description: 'Premium business cards with standard, matte, or gloss finishing. Elevate your networking game with sharp, professional colors.',
    basePrice: 15.00,
    estimatedDelivery: '2-3 Business Days',
    image: 'https://images.unsplash.com/photo-1589030343991-69ea1433b941?auto=format&fit=crop&w=600&q=80',
    category: 'Stationery',
    isActive: true,
    sizes: ['Standard (3.5" x 2.0")', 'Square (2.5" x 2.5")', 'Slim (3.5" x 1.75")'],
    materials: ['Standard Cardstock', 'Premium Linen', 'Recycled Kraft', 'Plastic Matte'],
    gsmOptions: [300, 350, 400],
    finishes: ['Matte', 'Glossy', 'UV Coated', 'Foil Stamping'],
    printingTypes: ['Digital Offset', 'Letterpress', 'Screen Printing']
  },
  {
    name: 'Flyers & Pamphlets',
    description: 'Vibrant marketing flyers to capture audience attention. Ideal for event promotions, sales sheets, and distribution campaigns.',
    basePrice: 25.00,
    estimatedDelivery: '3-4 Business Days',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=600&q=80',
    category: 'Marketing',
    isActive: true,
    sizes: ['A4 (8.27" x 11.69")', 'A5 (5.83" x 8.27")', 'Letter (8.5" x 11.0")'],
    materials: ['Standard Gloss Text', 'Premium Matte Cover', 'Eco-friendly Bond'],
    gsmOptions: [100, 130, 170, 250],
    finishes: ['Matte', 'Glossy', 'Uncoated'],
    printingTypes: ['Digital Offset', 'Laser Jet']
  },
  {
    name: 'Posters',
    description: 'Large-format high-definition prints. Perfect for shop window displays, indoor advertising, art prints, or presentation boards.',
    basePrice: 35.00,
    estimatedDelivery: '3-5 Business Days',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80',
    category: 'Marketing',
    isActive: true,
    sizes: ['A2 (16.5" x 23.4")', 'A1 (23.4" x 33.1")', 'Medium (18.0" x 24.0")', 'Large (24.0" x 36.0")'],
    materials: ['Premium Photo Paper', 'Satin Poster Stock', 'Heavy Weight Canvas'],
    gsmOptions: [170, 220, 300],
    finishes: ['Satin', 'Glossy', 'Matte'],
    printingTypes: ['Wide-Format Inkjet', 'Digital Offset']
  },
  {
    name: 'Customized T-Shirts',
    description: 'Premium quality cotton tees customized with your brand logo, event designs, or personal quotes. Available in multiple fits.',
    basePrice: 20.00,
    estimatedDelivery: '5-7 Business Days',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80',
    category: 'Apparel',
    isActive: true,
    sizes: ['Small (S)', 'Medium (M)', 'Large (L)', 'Extra Large (XL)', 'XXL'],
    materials: ['100% Ring-Spun Cotton', 'Polyester Blend', 'Organic Tri-Blend'],
    gsmOptions: [160, 180, 220],
    finishes: ['Soft-hand Print', 'Standard Screen Print', 'Embroidery'],
    printingTypes: ['Screen Printing', 'Direct to Garment (DTG)', 'Heat Transfer Vinyl']
  },
  {
    name: 'Roll-up Banners',
    description: 'Retractable pop-up banners complete with an aluminum stand and protective carrying case. Maximum visibility at trade shows.',
    basePrice: 85.00,
    estimatedDelivery: '4-6 Business Days',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
    category: 'Signage',
    isActive: true,
    sizes: ['Standard (33" x 80")', 'Wide (39" x 80")', 'Desktop (11" x 17")'],
    materials: ['13oz Blockout Vinyl', 'Premium PET Film (No-curl)'],
    gsmOptions: [400, 450],
    finishes: ['Matte', 'Satin Overlay'],
    printingTypes: ['Latex Inkjet', 'UV Curable Ink']
  },
  {
    name: 'Custom Ceramic Mugs',
    description: 'Durable 11oz and 15oz dishwasher-safe ceramic mugs. Ideal for corporate gifts, office branding, or promotional giveaways.',
    basePrice: 12.50,
    estimatedDelivery: '4-5 Business Days',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    category: 'Gifts',
    isActive: true,
    sizes: ['Standard (11 oz)', 'Large (15 oz)'],
    materials: ['Ceramic', 'Frosted Glass', 'Stainless Steel Travel'],
    gsmOptions: [],
    finishes: ['Glossy Glaze', 'Matte Paint Finish'],
    printingTypes: ['Sublimation Transfer', 'Pad Printing']
  }
];

// Helper to seed products if empty
const seedProductsIfNeeded = async () => {
  try {
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log('🌱 Seeding default products database...');
      for (const p of SEED_PRODUCTS) {
        await Product.create(p);
      }
      console.log('✅ Seeded default products.');
    }
  } catch (err) {
    console.error('Failed to seed products:', err);
  }
};

// Seed immediately on startup
setTimeout(seedProductsIfNeeded, 1000);

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({});
    res.status(200).json(products);
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ message: 'Server error retrieving products.' });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.status(200).json(product);
  } catch (err) {
    console.error('Get product by ID error:', err);
    res.status(500).json({ message: 'Server error retrieving product details.' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      basePrice,
      estimatedDelivery,
      image,
      category,
      sizes,
      materials,
      gsmOptions,
      finishes,
      printingTypes
    } = req.body;

    const product = await Product.create({
      name,
      description,
      basePrice: parseFloat(basePrice),
      estimatedDelivery: estimatedDelivery || '3-5 Business Days',
      image: image || 'https://images.unsplash.com/photo-1561070791-26c113006238?auto=format&fit=crop&w=600&q=80',
      category: category || 'General',
      isActive: true,
      sizes: Array.isArray(sizes) ? sizes : sizes ? sizes.split(',').map(s => s.trim()) : [],
      materials: Array.isArray(materials) ? materials : materials ? materials.split(',').map(m => m.trim()) : [],
      gsmOptions: Array.isArray(gsmOptions) ? gsmOptions : gsmOptions ? gsmOptions.split(',').map(g => parseInt(g.trim())) : [],
      finishes: Array.isArray(finishes) ? finishes : finishes ? finishes.split(',').map(f => f.trim()) : [],
      printingTypes: Array.isArray(printingTypes) ? printingTypes : printingTypes ? printingTypes.split(',').map(p => p.trim()) : []
    });

    res.status(201).json({ message: 'Product created successfully.', product });
  } catch (err) {
    console.error('Create product error:', err);
    res.status(500).json({ message: 'Server error creating product.' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      basePrice,
      estimatedDelivery,
      image,
      category,
      isActive,
      sizes,
      materials,
      gsmOptions,
      finishes,
      printingTypes
    } = req.body;

    const updatedData = {
      name,
      description,
      basePrice: basePrice ? parseFloat(basePrice) : undefined,
      estimatedDelivery,
      image,
      category,
      isActive: isActive !== undefined ? isActive : undefined,
      sizes: Array.isArray(sizes) ? sizes : undefined,
      materials: Array.isArray(materials) ? materials : undefined,
      gsmOptions: Array.isArray(gsmOptions) ? gsmOptions : undefined,
      finishes: Array.isArray(finishes) ? finishes : undefined,
      printingTypes: Array.isArray(printingTypes) ? printingTypes : undefined
    };

    // Remove undefined properties
    Object.keys(updatedData).forEach(key => updatedData[key] === undefined && delete updatedData[key]);

    const product = await Product.findByIdAndUpdate(req.params.id, { $set: updatedData }, { new: true });
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }

    res.status(200).json({ message: 'Product updated successfully.', product });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ message: 'Server error updating product.' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found.' });
    }
    res.status(200).json({ message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ message: 'Server error deleting product.' });
  }
};
