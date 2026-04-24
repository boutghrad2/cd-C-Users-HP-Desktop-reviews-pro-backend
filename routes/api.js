import express from 'express';
import rateLimit from 'express-rate-limit';
import Review from '../models/Review.js';
import Question from '../models/Question.js';

const router = express.Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
router.use(limiter);

// ??? ????????? ????????
router.get('/reviews/:shopDomain/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({
      shopDomain: req.params.shopDomain,
      productId: req.params.productId,
      status: 'approved'
    }).sort({ pinned: -1, date: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ????? ?????? ?????
router.post('/reviews/:shopDomain/:productId', async (req, res) => {
  try {
    const { author, email, rating, title, body, photos } = req.body;
    if (/(viagra|casino|lottery)/i.test(body)) {
      return res.status(400).json({ error: 'Spam detected' });
    }
    const newReview = new Review({
      shopDomain: req.params.shopDomain,
      productId: req.params.productId,
      reviewId: 'r_' + Date.now(),
      author, email, rating, title, body, photos,
      status: 'pending'
    });
    await newReview.save();
    res.status(201).json(newReview);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ??????? ??? ????
router.patch('/reviews/helpful/:reviewId', async (req, res) => {
  try {
    const { sessionId, action } = req.body;
    const review = await Review.findOne({ reviewId: req.params.reviewId });
    if (!review) return res.status(404).json({ error: 'Not found' });
    if (action === 'add' && !review.helpfulVoters.includes(sessionId)) {
      review.helpfulVoters.push(sessionId);
      review.helpful += 1;
    } else if (action === 'remove') {
      review.helpfulVoters = review.helpfulVoters.filter(v => v !== sessionId);
      review.helpful = Math.max(0, review.helpful - 1);
    }
    await review.save();
    res.json({ helpful: review.helpful });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;