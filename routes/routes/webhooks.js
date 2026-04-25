import express from 'express';
import crypto from 'crypto';
import Review from '../models/Review.js';
import Question from '../models/Question.js';

const router = express.Router();

// دالة التحقق من HMAC
const verifyHmac = (req, res, next) => {
  const hmac = req.headers['x-shopify-hmac-sha256'];
  if (!hmac) return res.status(401).send('No HMAC');

  const genHmac = crypto
    .createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(req.rawBody, 'utf8')
    .digest('base64');

  if (genHmac === hmac) {
    next();
  } else {
    console.error('⚠️ Webhook HMAC Mismatch');
    return res.status(403).send('Invalid HMAC');
  }
};

// Webhook: orders/paid
router.post('/orders/paid', verifyHmac, async (req, res) => {
  try {
    const order = req.body;
    const email = order.customer?.email?.toLowerCase();
    const shopDomain = req.headers['x-shopify-shop-domain'];

    if (email && shopDomain) {
      const result = await Review.updateMany(
        { shopDomain, email, verified: false, status: 'pending' },
        { $set: { verified: true, status: 'approved' } }
      );
      if (result.modifiedCount > 0) {
        console.log(`✅ Verified ${result.modifiedCount} reviews for ${email}`);
      }
    }
    res.status(200).send('OK');
  } catch (err) {
    console.error('Webhook Error:', err);
    res.status(500).send('Error');
  }
});

// Webhook: app/uninstalled
router.post('/app/uninstalled', verifyHmac, async (req, res) => {
  try {
    const shopDomain = req.body.myshopify_domain;
    await Review.deleteMany({ shopDomain });
    await Question.deleteMany({ shopDomain });
    console.log(`🗑️ Cleaned up data for ${shopDomain}`);
    res.status(200).send('OK');
  } catch (err) {
    res.status(500).send('Error');
  }
});

export default router;
