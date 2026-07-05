const mongoose = require('mongoose');
const MockModel = require('./mockDb');

const collectionName = 'quotes';

const schemaDefinition = {
  quoteId: { type: String, required: true, unique: true },
  customerId: { type: String, required: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  productName: { type: String, required: true },
  productSpec: {
    size: { type: String },
    material: { type: String },
    gsm: { type: Number },
    finish: { type: String },
    printingType: { type: String }
  },
  quantity: { type: Number, required: true },
  specialInstructions: { type: String, default: '' },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Generated'],
    default: 'Pending'
  },
  estimatedPrice: { type: Number, default: 0 },
  adminNotes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

let QuoteModel;

if (process.env.USE_MOCK_DB === 'true') {
  QuoteModel = new MockModel(collectionName);
} else {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  QuoteModel = mongoose.models.Quote || mongoose.model('Quote', schema);
}

module.exports = QuoteModel;
