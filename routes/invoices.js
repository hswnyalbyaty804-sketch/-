const router = require('express').Router();
const Invoice = require('../models/Invoice');
const Product = require('../models/Product');

// GET /api/invoices — جلب الفواتير
router.get('/', async (req, res) => {
  try {
    const { from, to, cashier, limit = 50 } = req.query;
    let query = {};
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to)   query.createdAt.$lte = new Date(to + 'T23:59:59');
    }
    if (cashier) query.cashier = { $regex: cashier, $options: 'i' };

    const invoices = await Invoice.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/invoices/today — مبيعات اليوم
router.get('/today', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const invoices = await Invoice.find({ createdAt: { $gte: today } });
    const total = invoices.reduce((s, i) => s + i.total, 0);
    const profit = invoices.reduce((s, i) => s + (i.profit || 0), 0);
    res.json({ count: invoices.length, total, profit, invoices });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices — إنشاء فاتورة جديدة
router.post('/', async (req, res) => {
  try {
    const { items, cashier, cashierId, discount = 0, paymentMethod = 'cash', notes } = req.body;
    if (!items || !items.length) return res.status(400).json({ error: 'الفاتورة فارغة' });

    let subtotal = 0, profit = 0;
    const processedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;
      if (product.stock < item.qty) {
        return res.status(400).json({ error: `المخزون غير كافي: ${product.nameAr}` });
      }

      const itemTotal = product.price * item.qty;
      subtotal += itemTotal;
      profit += (product.price - product.buyPrice) * item.qty;

      processedItems.push({
        productId: product._id,
        barcode:   product.barcode,
        nameAr:    product.nameAr,
        price:     product.price,
        buyPrice:  product.buyPrice,
        qty:       item.qty,
        total:     itemTotal,
      });

      // خصم من المخزون
      await Product.findByIdAndUpdate(product._id, { $inc: { stock: -item.qty } });
    }

    const total = subtotal - discount;
    const invoice = new Invoice({
      items: processedItems, subtotal, discount,
      total, profit, cashier, cashierId, paymentMethod, notes
    });
    await invoice.save();
    res.status(201).json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/invoices/:id — حذف فاتورة (إعادة المخزون)
router.delete('/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'الفاتورة غير موجودة' });

    // إعادة المخزون
    for (const item of invoice.items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.qty } });
    }
    await Invoice.findByIdAndDelete(req.params.id);
    res.json({ message: '✅ تم حذف الفاتورة وإعادة المخزون' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
