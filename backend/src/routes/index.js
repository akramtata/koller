const express = require('express');
const authRoutes = require('./authRoutes');
const subscriptionRoutes = require('./subscription');
const paymentRoutes = require('./payment');
const supportRoutes = require('./support');
const oauthRoutes = require('./oauth');

const router = express.Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/payments', paymentRoutes);
router.use('/support', supportRoutes);
router.use('/oauth', oauthRoutes);

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'TaTa LMS API is running',
    timestamp: new Date().toISOString()
  });
});

module.exports = router; 