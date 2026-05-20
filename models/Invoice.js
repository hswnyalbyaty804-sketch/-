const mongoose = require('mongoose');

const InvoiceItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  barcode:   String,
  nameAr:    String,
  price:     Number,
  buyPrice:  Number,
  qty:       Number,
  total:     Number,
});

const InvoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  items:         [InvoiceItemSchema],
  subtotal:      { type: Number, default: 0 },
  discount:      { type: Number, default: 0 },
  total:         { type: Number, required: true },
  profit:        { type: Number, default: 0 },
  cashier:       { type: String, default: '' },
  cashierId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  paymentMethod: { type: String, enum: ['cash', 'card', 'insurance'], default: 'cash' },
  notes:         { type: String, default: '' },
}, { timestamps: true });

// Auto-generate invoice number
InvoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Invoice').countDocuments();
    this.invoiceNumber = `INV-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Invoice', InvoiceSchema);
