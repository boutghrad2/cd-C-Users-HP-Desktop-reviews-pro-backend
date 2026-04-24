import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  shopDomain: { type: String, required: true, index: true },
  productId: { type: String, required: true, index: true },
  questionId: { type: String, required: true, unique: true },
  name: String,
  question: { type: String, required: true },
  answer: { text: String, date: String },
  votes: { type: Number, default: 0 },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Question', questionSchema);