const router = require('express').Router();
const Invoice = require('../models/Invoice');
const Product = require('../models/Product');

// GET /api/stats/dashboard — إحصائيات لوحة التحكم
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate()-7);
    const monthAgo = new Date(); monthAgo.setMonth(monthAgo.getMonth()-1);

    const [todayInvoices, weekInvoices, monthInvoices, products] = await Promise.all([
      Invoice.find({ createdAt: { $gte: today } }),
      Invoice.find({ createdAt: { $gte: weekAgo } }),
      Invoice.find({ createdAt: { $gte: monthAgo } }),
      Product.find({ active: true }),
    ]);

    const now3mo = new Date(); now3mo.setMonth(now3mo.getMonth()+3);
    const ym3 = `${now3mo.getFullYear()}-${String(now3mo.getMonth()+1).padStart(2,'0')}`;

    res.json({
      today: {
        sales:   todayInvoices.reduce((s,i)=>s+i.total,0),
        profit:  todayInvoices.reduce((s,i)=>s+(i.profit||0),0),
        invoices: todayInvoices.length,
      },
      week: {
        sales:   weekInvoices.reduce((s,i)=>s+i.total,0),
        invoices: weekInvoices.length,
      },
      month: {
        sales:   monthInvoices.reduce((s,i)=>s+i.total,0),
        invoices: monthInvoices.length,
      },
      inventory: {
        total:    products.length,
        outStock: products.filter(p=>p.stock===0).length,
        lowStock: products.filter(p=>p.stock>0&&p.stock<10).length,
        expiring: products.filter(p=>p.expiry&&p.expiry<=ym3).length,
        ok:       products.filter(p=>p.stock>=10).length,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stats/report?period=daily|weekly|monthly
router.get('/report', async (req, res) => {
  try {
    const { period = 'daily' } = req.query;
    const from = new Date();
    if (period === 'weekly')  from.setDate(from.getDate()-7);
    else if (period === 'monthly') from.setMonth(from.getMonth()-1);
    else from.setHours(0,0,0,0);

    const invoices = await Invoice.find({ createdAt: { $gte: from } }).sort({ createdAt: -1 });
    const products = await Product.find({ active: true });

    const now3mo = new Date(); now3mo.setMonth(now3mo.getMonth()+3);
    const ym3 = `${now3mo.getFullYear()}-${String(now3mo.getMonth()+1).padStart(2,'0')}`;

    const totalSales  = invoices.reduce((s,i)=>s+i.total,0);
    const totalProfit = invoices.reduce((s,i)=>s+(i.profit||0),0);

    // Top selling products
    const salesMap = {};
    invoices.forEach(inv => {
      inv.items.forEach(item => {
        if (!salesMap[item.nameAr]) salesMap[item.nameAr] = { qty:0, revenue:0 };
        salesMap[item.nameAr].qty += item.qty;
        salesMap[item.nameAr].revenue += item.total;
      });
    });
    const topProducts = Object.entries(salesMap)
      .map(([name,data])=>({name,...data}))
      .sort((a,b)=>b.revenue-a.revenue).slice(0,10);

    res.json({
      period, from, to: new Date(),
      totalSales, totalProfit,
      invoiceCount: invoices.length,
      avgInvoice: invoices.length ? Math.round(totalSales/invoices.length) : 0,
      invoices,
      topProducts,
      needReorder: products.filter(p=>p.stock<10).map(p=>({name:p.nameAr,stock:p.stock,barcode:p.barcode})),
      expiringSoon: products.filter(p=>p.expiry&&p.expiry<=ym3).map(p=>({name:p.nameAr,expiry:p.expiry})),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
