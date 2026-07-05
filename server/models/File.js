const mongoose = require('mongoose');
const MockModel = require('./mockDb');

const collectionName = 'files';

const schemaDefinition = {
  userId: { type: String, required: true },
  orderId: { type: String, default: '' },
  filename: { type: String, required: true },
  filepath: { type: String, required: true },
  mimetype: { type: String, required: true },
  size: { type: Number, required: true },
  storageType: { type: String, enum: ['local', 's3', 'cloudinary'], default: 'local' },
  createdAt: { type: Date, default: Date.now }
};

let FileModel;

if (process.env.USE_MOCK_DB === 'true') {
  FileModel = new MockModel(collectionName);
} else {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  FileModel = mongoose.models.File || mongoose.model('File', schema);
}

module.exports = FileModel;
