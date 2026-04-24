export const verifyShopifySession = async (req, res, next) => {
  const sessionToken = req.headers['x-shopify-session-token'];
  if (!sessionToken) return res.status(401).json({ error: 'No session token' });
  try {
    const payload = JSON.parse(Buffer.from(sessionToken, 'base64').toString());
    if (payload.shop && payload.exp > Date.now() / 1000) {
      req.shopDomain = payload.shop;
      return next();
    }
    return res.status(403).json({ error: 'Invalid session' });
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};