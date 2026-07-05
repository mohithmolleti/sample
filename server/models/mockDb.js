const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class MockModel {
  constructor(collectionName) {
    this.filePath = path.join(DATA_DIR, `${collectionName}.json`);
    if (!fs.existsSync(this.filePath)) {
      fs.writeFileSync(this.filePath, JSON.stringify([], null, 2));
    }
  }

  _read() {
    try {
      const data = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  _write(data) {
    fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2));
  }

  async find(query = {}) {
    const items = this._read();
    return items.filter(item => this._match(item, query));
  }

  async findOne(query = {}) {
    const items = this._read();
    const item = items.find(item => this._match(item, query));
    return item ? this._wrapInstance(item) : null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(doc) {
    const items = this._read();
    const newDoc = {
      _id: doc._id || Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    items.push(newDoc);
    this._write(items);
    return this._wrapInstance(newDoc);
  }

  async findByIdAndUpdate(id, update, options = { new: true }) {
    const items = this._read();
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;

    const current = items[index];
    const updated = {
      ...current,
      ...(update.$set || update),
      updatedAt: new Date().toISOString()
    };
    items[index] = updated;
    this._write(items);
    return this._wrapInstance(updated);
  }

  async findOneAndUpdate(query, update, options = { new: true }) {
    const items = this._read();
    const index = items.findIndex(item => this._match(item, query));
    if (index === -1) return null;

    const current = items[index];
    const updated = {
      ...current,
      ...(update.$set || update),
      updatedAt: new Date().toISOString()
    };
    items[index] = updated;
    this._write(items);
    return this._wrapInstance(updated);
  }

  async findByIdAndDelete(id) {
    const items = this._read();
    const index = items.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = items.splice(index, 1)[0];
    this._write(items);
    return deleted;
  }

  async countDocuments(query = {}) {
    const items = this._read();
    return items.filter(item => this._match(item, query)).length;
  }

  _match(item, query) {
    for (const key in query) {
      if (query[key] && typeof query[key] === 'object' && !Array.isArray(query[key])) {
        // Handle basic operators like $or, $in, $gte, $lte
        if (key === '$or') {
          return query[key].some(q => this._match(item, q));
        }
        // If it's a field with an operator (e.g. { age: { $gte: 18 } })
        const val = item[key];
        const opQuery = query[key];
        for (const op in opQuery) {
          if (op === '$in' && Array.isArray(opQuery[op])) {
            if (!opQuery[op].includes(val)) return false;
          } else if (op === '$gte') {
            if (val < opQuery[op]) return false;
          } else if (op === '$lte') {
            if (val > opQuery[op]) return false;
          } else if (op === '$ne') {
            if (val === opQuery[op]) return false;
          }
        }
      } else {
        if (item[key] !== query[key]) return false;
      }
    }
    return true;
  }

  _wrapInstance(item) {
    // Add a save() method to mimic Mongoose documents
    const model = this;
    return {
      ...item,
      save: async function() {
        const items = model._read();
        const idx = items.findIndex(x => x._id === this._id);
        this.updatedAt = new Date().toISOString();
        if (idx !== -1) {
          items[idx] = { ...this };
        } else {
          items.push({ ...this });
        }
        model._write(items);
        return this;
      }
    };
  }
}

module.exports = MockModel;
