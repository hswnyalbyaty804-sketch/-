const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /api/auth/login  — تسجيل الدخول بالـ PIN
router.post('/login', async (req, res) => {
  try {
    const { pin } = req.body;
    if (!pin) return res.status(400).json({ error: 'أدخل الرمز' });

    const user = await User.findOne({ pin, active: true });
    if (!user) return res.status(401).json({ error: 'رمز خاطئ' });

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, role: user.role, color: user.color }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/change-pin
router.post('/change-pin', async (req, res) => {
  try {
    const { oldPin, newPin } = req.body;
    const user = await User.findOne({ pin: oldPin });
    if (!user) return res.status(401).json({ error: 'الرمز القديم غير صحيح' });
    if (!newPin || newPin.length < 4) return res.status(400).json({ error: 'الرمز الجديد قصير' });

    user.pin = newPin;
    await user.save();
    res.json({ message: '✅ تم تغيير الرمز بنجاح' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
