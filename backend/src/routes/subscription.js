const express = require('express');
const { body, param, query } = require('express-validator');
const subscriptionController = require('../controllers/subscriptionController');
const { protect, restrictTo } = require('../middleware/auth');
const { validateRequired } = require('../middleware/auth');

const router = express.Router();

// Get all available subscription plans (public)
router.get('/plans', subscriptionController.getSubscriptionPlans);

// Apply authentication middleware to all other routes
router.use(protect);

// Get organization's current subscription
router.get(
  '/organization/:organizationId',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    validateRequired
  ],
  subscriptionController.getOrganizationSubscription
);

// Subscribe to a plan
router.post(
  '/organization/:organizationId/subscribe',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    body('planId').isMongoId().withMessage('Invalid plan ID'),
    body('billingCycle').isIn(['monthly', 'annual']).withMessage('Billing cycle must be monthly or annual'),
    body('paymentMethod.type').isIn(['stripe', 'paypal', 'bank-transfer', 'credit-card', 'debit-card', 'invoice'])
      .withMessage('Invalid payment method type'),
    body('autoRenew').optional().isBoolean().withMessage('Auto-renew must be a boolean'),
    validateRequired
  ],
  subscriptionController.subscribeToPlan
);

// Upgrade subscription plan
router.put(
  '/organization/:organizationId/upgrade',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    body('newPlanId').isMongoId().withMessage('Invalid new plan ID'),
    body('billingCycle').isIn(['monthly', 'annual']).withMessage('Billing cycle must be monthly or annual'),
    body('immediate').optional().isBoolean().withMessage('Immediate must be a boolean'),
    validateRequired
  ],
  subscriptionController.upgradeSubscription
);

// Cancel subscription
router.put(
  '/organization/:organizationId/cancel',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    body('reason').optional().isString().trim().isLength({ min: 1, max: 500 })
      .withMessage('Reason must be between 1 and 500 characters'),
    body('feedback').optional().isString().trim().isLength({ min: 1, max: 1000 })
      .withMessage('Feedback must be between 1 and 1000 characters'),
    validateRequired
  ],
  subscriptionController.cancelSubscription
);

// Reactivate subscription
router.put(
  '/organization/:organizationId/reactivate',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    validateRequired
  ],
  subscriptionController.reactivateSubscription
);

// Get subscription usage
router.get(
  '/organization/:organizationId/usage',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    validateRequired
  ],
  subscriptionController.getSubscriptionUsage
);

// Get billing history
router.get(
  '/organization/:organizationId/billing',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    query('status').optional().isIn(['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'disputed'])
      .withMessage('Invalid status'),
    validateRequired
  ],
  subscriptionController.getBillingHistory
);

// Admin routes for managing subscriptions
router.use(restrictTo('admin', 'moderator'));

// Get all organizations with subscriptions (admin only)
router.get(
  '/admin/organizations',
  [
    query('status').optional().isIn(['active', 'trial', 'expired', 'cancelled', 'suspended'])
      .withMessage('Invalid status'),
    query('plan').optional().isString().withMessage('Plan must be a string'),
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validateRequired
  ],
  async (req, res) => {
    try {
      const { status, plan, page = 1, limit = 20 } = req.query;
      
      const match = {};
      if (status) match['subscription.status'] = status;
      if (plan) match['subscription.plan'] = plan;
      
      const organizations = await Organization.find(match)
        .populate('subscription.plan')
        .select('name slug subscription billing statistics status createdAt')
        .sort({ createdAt: -1 })
        .limit(limit * 1)
        .skip((page - 1) * limit);
      
      const total = await Organization.countDocuments(match);
      
      res.status(200).json({
        success: true,
        data: {
          organizations,
          pagination: {
            current: parseInt(page),
            pages: Math.ceil(total / limit),
            total
          }
        },
        message: 'Organizations retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve organizations',
        error: error.message
      });
    }
  }
);

// Suspend organization subscription (admin only)
router.put(
  '/admin/organization/:organizationId/suspend',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    body('reason').isString().trim().isLength({ min: 1, max: 500 })
      .withMessage('Reason must be between 1 and 500 characters'),
    validateRequired
  ],
  async (req, res) => {
    try {
      const { organizationId } = req.params;
      const { reason } = req.body;
      
      const organization = await Organization.findById(organizationId);
      if (!organization) {
        return res.status(404).json({
          success: false,
          message: 'Organization not found'
        });
      }
      
      organization.subscription.status = 'suspended';
      organization.status = 'suspended';
      
      await organization.save();
      
      // Track analytics
      const analytics = new Analytics({
        organization: organizationId,
        user: req.user.id,
        type: 'business',
        category: 'subscription',
        action: 'subscription_suspended',
        metadata: {
          reason,
          suspendedBy: req.user.id,
          suspendedAt: new Date()
        }
      });
      
      await analytics.save();
      
      res.status(200).json({
        success: true,
        message: 'Organization subscription suspended successfully',
        data: {
          status: organization.subscription.status,
          suspendedAt: new Date()
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to suspend organization subscription',
        error: error.message
      });
    }
  }
);

// Reactivate suspended organization (admin only)
router.put(
  '/admin/organization/:organizationId/reactivate',
  [
    param('organizationId').isMongoId().withMessage('Invalid organization ID'),
    validateRequired
  ],
  async (req, res) => {
    try {
      const { organizationId } = req.params;
      
      const organization = await Organization.findById(organizationId);
      if (!organization) {
        return res.status(404).json({
          success: false,
          message: 'Organization not found'
        });
      }
      
      if (organization.subscription.status !== 'suspended') {
        return res.status(400).json({
          success: false,
          message: 'Organization is not suspended'
        });
      }
      
      organization.subscription.status = 'active';
      organization.status = 'active';
      
      await organization.save();
      
      // Track analytics
      const analytics = new Analytics({
        organization: organizationId,
        user: req.user.id,
        type: 'business',
        category: 'subscription',
        action: 'subscription_reactivated_admin',
        metadata: {
          reactivatedBy: req.user.id,
          reactivatedAt: new Date()
        }
      });
      
      await analytics.save();
      
      res.status(200).json({
        success: true,
        message: 'Organization subscription reactivated successfully',
        data: {
          status: organization.subscription.status,
          reactivatedAt: new Date()
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to reactivate organization subscription',
        error: error.message
      });
    }
  }
);

// Get subscription analytics (admin only)
router.get(
  '/admin/analytics',
  [
    query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO date'),
    query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO date'),
    query('groupBy').optional().isIn(['day', 'week', 'month']).withMessage('Group by must be day, week, or month'),
    validateRequired
  ],
  async (req, res) => {
    try {
      const { startDate, endDate, groupBy = 'month' } = req.query;
      
      const match = {};
      if (startDate && endDate) {
        match.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
      }
      
      // Get subscription analytics
      const subscriptionStats = await Organization.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalOrganizations: { $sum: 1 },
            activeSubscriptions: {
              $sum: { $cond: [{ $eq: ['$subscription.status', 'active'] }, 1, 0] }
            },
            trialSubscriptions: {
              $sum: { $cond: [{ $eq: ['$subscription.status', 'trial'] }, 1, 0] }
            },
            cancelledSubscriptions: {
              $sum: { $cond: [{ $eq: ['$subscription.status', 'cancelled'] }, 1, 0] }
            },
            suspendedSubscriptions: {
              $sum: { $cond: [{ $eq: ['$subscription.status', 'suspended'] }, 1, 0] }
            },
            totalRevenue: { $sum: '$billing.monthlyPrice' }
          }
        }
      ]);
      
      // Get plan distribution
      const planDistribution = await Organization.aggregate([
        { $match: match },
        {
          $lookup: {
            from: 'subscriptionplans',
            localField: 'subscription.plan',
            foreignField: '_id',
            as: 'plan'
          }
        },
        {
          $group: {
            _id: '$plan.name',
            count: { $sum: 1 },
            revenue: { $sum: '$billing.monthlyPrice' }
          }
        },
        { $sort: { count: -1 } }
      ]);
      
      // Get growth trends
      const growthTrends = await Organization.aggregate([
        { $match: match },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            newSubscriptions: { $sum: 1 },
            revenue: { $sum: '$billing.monthlyPrice' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]);
      
      res.status(200).json({
        success: true,
        data: {
          overview: subscriptionStats[0] || {},
          planDistribution,
          growthTrends
        },
        message: 'Subscription analytics retrieved successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve subscription analytics',
        error: error.message
      });
    }
  }
);

module.exports = router;
