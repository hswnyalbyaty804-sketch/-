const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  username: { type: String, required: true, unique: true },
  pin:      { type: String, required: true },
  role:     { type: String, enum: ['owner', 'pharmacist', 'cashier'], default: 'cashier' },
  color:    { type: String, default: '#10b981' },
  active:   { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
