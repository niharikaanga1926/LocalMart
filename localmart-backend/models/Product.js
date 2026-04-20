const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  vendor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  description: { type: String },
  price: { type: Number, required: true, min: 0 },
  category: {
    type: String,
    enum: ['grocery', 'vegetables', 'fruits', 'dairy', 'homemade', 'bakery', 'other'],
    required: true
  },
  images: [{ type: String }],
  stock: { type: Number, default: 0 },
  unit: { type: String, default: 'kg' }, // kg, litre, piece, dozen
  isAvailable: { type: Boolean, default: true },
  ratings: {
    average: { type: Number, default: 0 },
    count: { type: Number, default: 0 }
  },
  tags: [String],
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text' }); // Full-text search

module.exports = mongoose.model('Product', productSchema);