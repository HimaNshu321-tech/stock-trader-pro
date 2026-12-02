import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true },
  userId: { type: String, default: 'himanshu_demo' },
  symbol: { type: String, required: true },
  category: { type: String, required: true },
  side: { type: String, enum: ['BUY', 'SELL'], required: true },
  qty: { type: Number, required: true },
  price: { type: Number, required: true },
  total: { type: Number, required: true },
  status: { type: String, default: 'EXECUTED' },
  time: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);