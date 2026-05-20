const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  barcode:          { type: String, required: true, unique: true },
  nameAr:           { type: String, required: true },
  nameEn:           { type: String, default: '' },
  price:            { type: Number, required: true, min: 0 },
  buyPrice:         { type: Number, default: 0 },
  stock:            { type: Number, default: 0, min: 0 },
  unit:             { type: String, default: 'علبة' },
  category:         { type: String, default: 'عام' },
  company:          { type: String, default: '' },
  activeIngredient: { type: String, default: '' },
  color:            { type: String, default: '#10b981' },
  expiry:           { type: String, default: '' },
  active:           { type: Boolean, default: true },
}, { timestamps: true });

ProductSchema.index({ barcode: 1 });
ProductSchema.index({ nameAr: 'text', nameEn: 'text', activeIngredient: 'text' });

module.exports = mongoose.model('Product', ProductSchema);
