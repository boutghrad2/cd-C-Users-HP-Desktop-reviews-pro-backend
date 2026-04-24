import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  shopDomain: { type: String, required: true, index: true },
  productId: { type: String, required: true, index: true },
  reviewId: { type: String, required: true, unique: true },
  author: { type: String, required: true },
  email: String,
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: String,
  body: { type: String, required: true },
  photos: [String],
  status: { type: String, enum: ['pending', 'approved', 'auto_rejected', 'rejected'], default: 'pending' },
  verified: { type: Boolean, default: false },
  pinned: { type: Boolean, default: false },
  reply: { text: String, date: String },
  helpful: { type: Number, default: 0 },
  helpfulVoters: [String],
  reports: [{ reason: String, sessionId: String, date: { type: Date, default: Date.now } }],
  date: { type: Date, default: Date.now }
}, { timestamps: true });

reviewSchema.index({ shopDomain: 1, productId: 1, status: 1 });

export default mongoose.model('Review', reviewSchema);