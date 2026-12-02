import mongoose from 'mongoose';

const holdingSchema = new mongoose.Schema({
  symbol: { type: String, required: true },
  category: { type: String, required: true },
  qty: { type: Number, required: true },
  avgPrice: { type: Number, required: true },
});

const accountSchema = new mongoose.Schema({
  userId: { type: String, default: 'himanshu_demo', unique: true },
  name: { type: String, default: 'Himanshu' },
  balance: { type: Number, default: 200000 }, // ₹2,00,000 Virtual Cash
  holdings: [holdingSchema],
});

export default mongoose.model('Account', accountSchema);