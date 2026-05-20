require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// ── Middleware ──
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Connect MongoDB ──
mongoose.connect(process.env.MONGODB_URI, {
  dbName: process.env.DB_NAME || 'pharmacy_db',
serverSelectionTimeoutMS: 30000,
connectTimeoutMS: 30000,
socketTimeoutMS: 30000,
})
.then(() => {
  console.log('✅ متصل بـ MongoDB Atlas بنجاح');
  seedDefaultData();
})
.catch(err => console.error('❌ خطأ في الاتصال:', err.message));

// ── Routes ──
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/stats',    require('./routes/stats'));
app.use('/api/users',    require('./routes/users'));

// ── Health check ──
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'صيدلية طه - API يعمل ✅', time: new Date() });
});

// ── Error handler ──
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'خطأ في السيرفر', details: err.message });
});

// ── Seed default data ──
async function seedDefaultData() {
  const User = require('./models/User');
  const Product = require('./models/Product');

  const existingUsers = await User.countDocuments();
  if (existingUsers === 0) {
    const bcrypt = require('bcryptjs');
    await User.insertMany([
      { name: 'طه - المالك', username: 'taha', pin: '1122', role: 'owner', color: '#f59e0b' },
      { name: 'أحمد - الصيدلاني', username: 'ahmed', pin: '2233', role: 'pharmacist', color: '#10b981' },
      { name: 'سارة - الكاشير', username: 'sara', pin: '3344', role: 'cashier', color: '#60a5fa' },
    ]);
    console.log('✅ تم إضافة المستخدمين الافتراضيين');
  }

  const existingProducts = await Product.countDocuments();
  if (existingProducts === 0) {
    await Product.insertMany(IRAQ_DRUGS);
    console.log('✅ تم إضافة قاعدة الأدوية العراقية');
  }
}

const IRAQ_DRUGS = [
  { barcode:'6291048100001', nameAr:'باراسيتامول 500مغ', nameEn:'Paracetamol', price:1500, buyPrice:900, stock:45, unit:'علبة/20 قرص', category:'مسكنات', company:'سامراء للأدوية', activeIngredient:'Paracetamol', color:'#10b981', expiry:'2027-06' },
  { barcode:'6291048100002', nameAr:'أموكسيسيلين 250مغ', nameEn:'Amoxicillin', price:3500, buyPrice:2100, stock:8, unit:'علبة/16 كبسولة', category:'مضادات حيوية', company:'نينوى فارما', activeIngredient:'Amoxicillin', color:'#f87171', expiry:'2025-11' },
  { barcode:'6291048100003', nameAr:'أوميبرازول 20مغ', nameEn:'Omeprazole', price:5000, buyPrice:3000, stock:3, unit:'علبة/14 كبسولة', category:'معدة', company:'بغداد للأدوية', activeIngredient:'Omeprazole', color:'#34d399', expiry:'2025-12' },
  { barcode:'6291048100004', nameAr:'ميتفورمين 500مغ', nameEn:'Metformin', price:2500, buyPrice:1500, stock:120, unit:'علبة/30 قرص', category:'سكري', company:'البصرة فارما', activeIngredient:'Metformin', color:'#60a5fa', expiry:'2027-03' },
  { barcode:'6291048100005', nameAr:'أتورفاستاتين 20مغ', nameEn:'Atorvastatin', price:8000, buyPrice:4800, stock:67, unit:'علبة/30 قرص', category:'قلب', company:'كربلاء فارما', activeIngredient:'Atorvastatin', color:'#a78bfa', expiry:'2026-08' },
  { barcode:'6291048100006', nameAr:'سيتيريزين 10مغ', nameEn:'Cetirizine', price:2000, buyPrice:1200, stock:0, unit:'علبة/10 أقراص', category:'حساسية', company:'سامراء للأدوية', activeIngredient:'Cetirizine', color:'#fbbf24', expiry:'2026-09' },
  { barcode:'6291048100007', nameAr:'إيبوبروفين 400مغ', nameEn:'Ibuprofen', price:2200, buyPrice:1320, stock:55, unit:'علبة/20 قرص', category:'مسكنات', company:'نينوى فارما', activeIngredient:'Ibuprofen', color:'#fb923c', expiry:'2026-06' },
  { barcode:'6291048100008', nameAr:'أملوديبين 5مغ', nameEn:'Amlodipine', price:6000, buyPrice:3600, stock:22, unit:'علبة/30 قرص', category:'قلب', company:'بغداد للأدوية', activeIngredient:'Amlodipine', color:'#e879f9', expiry:'2027-01' },
  { barcode:'6291048100009', nameAr:'فيتامين D3 1000', nameEn:'Vitamin D3', price:7000, buyPrice:4200, stock:15, unit:'علبة/30 كبسولة', category:'فيتامينات', company:'كربلاء فارما', activeIngredient:'Cholecalciferol', color:'#facc15', expiry:'2026-11' },
  { barcode:'6291048100010', nameAr:'فلوكونازول 150مغ', nameEn:'Fluconazole', price:4500, buyPrice:2700, stock:88, unit:'كبسولة واحدة', category:'مضاد فطريات', company:'نينوى فارما', activeIngredient:'Fluconazole', color:'#f472b6', expiry:'2027-05' },
  { barcode:'6291048100011', nameAr:'ريلاكسون كريم', nameEn:'Relaxon Cream', price:12000, buyPrice:7200, stock:30, unit:'أنبوبة 30غ', category:'جلدية', company:'سامراء للأدوية', activeIngredient:'Diclofenac', color:'#4ade80', expiry:'2026-04' },
  { barcode:'6291048100012', nameAr:'ليفوثيروكسين 100مغ', nameEn:'Levothyroxine', price:9500, buyPrice:5700, stock:6, unit:'علبة/30 قرص', category:'هرمونات', company:'البصرة فارما', activeIngredient:'Levothyroxine', color:'#2dd4bf', expiry:'2025-10' },
];

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 السيرفر يعمل على المنفذ ${PORT}`);
});
