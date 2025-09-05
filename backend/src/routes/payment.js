const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

// Stripe webhook (no auth required)
router.post('/webhook', express.raw({type: 'application/json'}), paymentController.handleWebhook);

// Create checkout session
router.post('/create-checkout-session', protect, paymentController.createCheckoutSession);

// Get subscription status
router.get('/subscription-status', protect, paymentController.getSubscriptionStatus);

// Cancel subscription
router.post('/cancel-subscription', protect, paymentController.cancelSubscription);

module.exports = router;
