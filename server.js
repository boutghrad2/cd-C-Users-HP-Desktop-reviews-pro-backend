import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import mongoose from 'mongoose';
import compression from 'compression';
import cors from 'cors';
import '@shopify/shopify-api/adapters/node';
import { shopifyApi } from '@shopify/shopify-api';

const PORT = process.env.PORT || 3000;

const shopify = shopifyApi({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET,
  scopes: process.env.SCOPES.split(","),
  hostName: process.env.HOST.replace(/https:\/\//, ""),
  apiVersion: '2024-10',
  isEmbeddedApp: true,
});

const app = express();
app.use(compression());
app.use(cors());
app.use(express.json({
  verify: (req, res, buf) => { req.rawBody = buf; }
}));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('? Connected to MongoDB'))
  .catch(err => console.error('? MongoDB Error:', err));

app.listen(PORT, () => console.log(`?? Server running on port ${PORT}`));