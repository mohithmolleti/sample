const mongoose = require('mongoose');
const MockModel = require('./mockDb');
const bcrypt = require('bcryptjs');

const collectionName = 'users';

const schemaDefinition = {
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  companyName: { type: String, default: '' },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  profilePhoto: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
};

let UserModel;

if (process.env.USE_MOCK_DB === 'true') {
  UserModel = new MockModel(collectionName);
} else {
  const schema = new mongoose.Schema(schemaDefinition, { timestamps: true });
  // Add mongoose pre-save hook to hash password if modified
  schema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
      next();
    } catch (err) {
      next(err);
    }
  });
  UserModel = mongoose.models.User || mongoose.model('User', schema);
}

// Add static helper method to compare passwords
UserModel.comparePassword = async function(candidatePassword, hashedPassword) {
  return bcrypt.compare(candidatePassword, hashedPassword);
};

// Add static helper method to hash password for mock db
UserModel.hashPassword = async function(password) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

module.exports = UserModel;
