import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, required: true, match: /^\d{10}$/ },
  passwordHash: { type: String, required: true, select: false },
  sessionVersion: { type: Number, default: 0, select: false },
}, { timestamps: true });
export const User = mongoose.model('User', schema);
export const publicUser = user => ({ id: user.id, name: user.name, email: user.email, phone: user.phone });
