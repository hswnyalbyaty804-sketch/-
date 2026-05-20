const router = require('express').Router();
const Product = require('../models/Product');

// GET /api/products — جلب كل الأدوية
router.get('/', async (req, res) => {
  try {
    const { search, category, low_stock, expiring } = req.query;
    let query = { active: true };

    if (search) {
      query.$or = [
        { nameAr: { $regex: search, $options: 'i' } },
        { nameEn: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
        { activeIngredient: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) query.category = category;
    if (low_stock === 'true') query.stock = { $lt: 10 };
    if (expiring === 'true') {
      const threeMonths = new Date();
      threeMonths.setMonth(threeMonths.getMonth() + 3);
      const ym = `${threeMonths.getFullYear()}-${String(threeMonths.getMonth()+1).padStart(2,'0')}`;
      query.expiry = { $lte: ym, $ne: '' };
    }

    const products = await Product.find(query).sort({ nameAr: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/barcode/:barcode — بحث بالباركود
router.get('/barcode/:barcode', async (req, res) => {
  try {
    const product = await Product.findOne({ barcode: req.params.barcode, active: true });
    if (!product) return res.status(404).json({ error: 'لم يُعرف الباركود', found: false });
    res.json({ found: true, product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products — إضافة دواء جديد
router.post('/', async (req, res) => {
  try {
    const existing = await Product.findOne({ barcode: req.body.barcode });
    if (existing) return res.status(400).json({ error: 'الباركود موجود مسبقاً' });

    const product = new Product(req.body);
    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/products/:id — تعديل دواء
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ error: 'الدواء غير موجود' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/products/:id — حذف دواء
router.delete('/:id', async (req, res) => {
  try {
    await Product.findByIdAndUpdate(req.params.id, { active: false });
    res.json({ message: '✅ تم الحذف' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/products/:id/stock — تحديث المخزون فقط
router.patch('/:id/stock', async (req, res) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add' | 'subtract' | 'set'
    let update;
    if (operation === 'add')      update = { $inc: { stock: quantity } };
    else if (operation === 'subtract') update = { $inc: { stock: -quantity } };
    else                          update = { $set: { stock: quantity } };

    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
