const mongoose = require('mongoose');
const MockModel = require('./mockDb');

const collectionName = 'notifications';

const schemaDefinition = {
  userId: { type: String, required: true }, // can be user ID or 'admin'
  title: { type: String, required: true },
  message: { type: String, required: true },
  read: { type: Boolean, default: false },
  type: { type: String, enum: ['info', 'success', 'warning', 'danger'], default: 'info' },
  orderId: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
};

let NotificationModel;

if (process.env.USE_MOCK_DB === 'true') {
  NotificationModel = new MockModel(collectionName);
} else {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  NotificationModel = mongoose.models.Notification || mongoose.model('Notification', schema);
}

module.exports = NotificationModel;
