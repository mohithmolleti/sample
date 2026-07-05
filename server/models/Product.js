const mongoose = require('mongoose');
const MockModel = require('./mockDb');

const collectionName = 'products';

const schemaDefinition = {
  name: { type: String, required: true },
  description: { type: String, required: true },
  basePrice: { type: Number, required: true, default: 0 },
  estimatedDelivery: { type: String, required: true, default: '3-5 Business Days' },
  image: { type: String, default: '' },
  category: { type: String, default: 'General' },
  isActive: { type: Boolean, default: true },
  sizes: [{ type: String }],
  materials: [{ type: String }],
  gsmOptions: [{ type: Number }],
  finishes: [{ type: String }],
  printingTypes: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

let ProductModel;

if (process.env.USE_MOCK_DB === 'true') {
  ProductModel = new MockModel(collectionName);
} else {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  ProductModel = mongoose.models.Product || mongoose.model('Product', schema);
}

module.exports = ProductModel;
