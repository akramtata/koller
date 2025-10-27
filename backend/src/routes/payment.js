const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { 
  setOrganizationContext, 
  requireOrganization,
  checkOrganizationAccess 
} = require('../middleware/organization');

// Stripe webhook (no auth required - handles payment events)
router.post('/webhook', express.raw({type: 'application/json'}), paymentController.handleWebhook);

// Create checkout session (requires organization context)
router.post(
  '/create-checkout-session', 
  protect, 
  setOrganizationContext,
  requireOrganization,
  checkOrganizationAccess,
  paymentController.createCheckoutSession
);

// Get subscription status (requires organization context)
router.get(
  '/subscription-status', 
  protect, 
  setOrganizationContext,
  requireOrganization,
  paymentController.getSubscriptionStatus
);

// Cancel subscription (requires organization context)
router.post(
  '/cancel-subscription', 
  protect, 
  setOrganizationContext,
  requireOrganization,
  checkOrganizationAccess,
  paymentController.cancelSubscription
);

module.exports = router;
