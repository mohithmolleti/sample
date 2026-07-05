const mongoose = require('mongoose');
const MockModel = require('./mockDb');

const collectionName = 'orders';

const schemaDefinition = {
  orderId: { type: String, required: true, unique: true },
  customerId: { type: String, required: true },
  customerName: { type: String, required: true },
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
  deliveryAddress: { type: String, required: true },
  expectedDeliveryDate: { type: Date },
  artworkFile: {
    filename: { type: String },
    filepath: { type: String },
    mimetype: { type: String },
    size: { type: Number }
  },
  trackingTimeline: [
    {
      status: { type: String },
      updatedAt: { type: Date, default: Date.now },
      comments: { type: String }
    }
  ],
  currentStatus: {
    type: String,
    enum: [
      'Pending',
      'Artwork Review',
      'Approved',
      'Printing',
      'Quality Check',
      'Packaging',
      'Out For Delivery',
      'Delivered',
      'Cancelled'
    ],
    default: 'Pending'
  },
  priceDetails: {
    baseCost: { type: Number, default: 0 },
    customizations: { type: Number, default: 0 },
    gst: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  assignedDesigner: { type: String, default: '' },
  assignedStaff: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

let OrderModel;

if (process.env.USE_MOCK_DB === 'true') {
  OrderModel = new MockModel(collectionName);
} else {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  OrderModel = mongoose.models.Order || mongoose.model('Order', schema);
}

module.exports = OrderModel;
