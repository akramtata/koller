const Organization = require('../models/Organization');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Analytics = require('../models/Analytics');

// Get all available subscription plans
const getSubscriptionPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.findActive();
    
    res.status(200).json({
      success: true,
      data: plans,
      message: 'Subscription plans retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve subscription plans',
      error: error.message
    });
  }
};

// Get organization's current subscription
const getOrganizationSubscription = async (req, res) => {
  try {
    const { organizationId } = req.params;
    
    const organization = await Organization.findById(organizationId)
      .populate('subscription.plan')
      .select('subscription billing settings statistics');
    
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: organization,
      message: 'Organization subscription retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve organization subscription',
      error: error.message
    });
  }
};

// Subscribe to a plan
const subscribeToPlan = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { planId, billingCycle, paymentMethod, autoRenew = true } = req.body;
    
    // Validate organization
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    // Validate plan
    const plan = await SubscriptionPlan.findById(planId);
    if (!plan || !plan.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or inactive subscription plan'
      });
    }
    
    // Check if organization can afford the plan
    if (organization.statistics.totalUsers > plan.limits.users && plan.limits.users !== -1) {
      return res.status(400).json({
        success: false,
        message: `Current user count (${organization.statistics.totalUsers}) exceeds plan limit (${plan.limits.users})`
      });
    }
    
    if (organization.statistics.totalCourses > plan.limits.courses && plan.limits.courses !== -1) {
      return res.status(400).json({
        success: false,
        message: `Current course count (${organization.statistics.totalCourses}) exceeds plan limit (${plan.limits.courses})`
      });
    }
    
    // Calculate pricing
    const price = billingCycle === 'annual' ? plan.pricing.annual : plan.pricing.monthly;
    const discount = billingCycle === 'annual' ? plan.pricing.discount : 0;
    const discountedPrice = price * (1 - discount / 100);
    
    // Set subscription dates
    const now = new Date();
    const startDate = now;
    const endDate = new Date(now);
    if (billingCycle === 'annual') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }
    
    // Update organization subscription
    organization.subscription = {
      plan: planId,
      status: 'active',
      startDate,
      endDate,
      autoRenew,
      nextBillingDate: endDate
    };
    
    organization.billing.monthlyPrice = plan.pricing.monthly;
    organization.billing.annualPrice = plan.pricing.annual;
    organization.billing.currency = plan.pricing.currency;
    
    // Update plan limits
    organization.subscription.maxUsers = plan.limits.users;
    organization.subscription.maxCourses = plan.limits.courses;
    organization.subscription.maxStorage = plan.limits.storage;
    
    // Set features
    organization.subscription.features = plan.features.map(feature => ({
      name: feature.name,
      enabled: feature.enabled,
      limit: feature.limit
    }));
    
    await organization.save();
    
    // Create payment record
    const payment = new Payment({
      organization: organizationId,
      user: req.user.id,
      type: 'subscription',
      status: 'pending',
      amount: discountedPrice,
      originalAmount: price,
      discount: discount,
      totalAmount: discountedPrice,
      currency: plan.pricing.currency,
      billingCycle: billingCycle === 'annual' ? 'annual' : 'monthly',
      subscription: {
        plan: planId,
        startDate,
        endDate,
        autoRenew,
        nextBillingDate: endDate
      },
      paymentMethod: {
        type: paymentMethod.type,
        details: paymentMethod.details || {},
        isDefault: true
      },
      metadata: {
        description: `Subscription to ${plan.name} plan`,
        notes: `Billing cycle: ${billingCycle}`
      }
    });
    
    await payment.save();
    
    // Track analytics
    const analytics = new Analytics({
      organization: organizationId,
      user: req.user.id,
      type: 'business',
      category: 'subscription',
      action: 'plan_subscribed',
      value: discountedPrice,
      metadata: {
        planName: plan.name,
        planType: plan.type,
        billingCycle,
        price,
        discountedPrice
      }
    });
    
    await analytics.save();
    
    res.status(200).json({
      success: true,
      data: {
        organization,
        payment,
        plan
      },
      message: 'Successfully subscribed to plan'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to subscribe to plan',
      error: error.message
    });
  }
};

// Upgrade subscription plan
const upgradeSubscription = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { newPlanId, billingCycle, immediate = false } = req.body;
    
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    const currentPlan = await SubscriptionPlan.findById(organization.subscription.plan);
    const newPlan = await SubscriptionPlan.findById(newPlanId);
    
    if (!newPlan || !newPlan.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or inactive subscription plan'
      });
    }
    
    // Calculate proration if immediate upgrade
    let prorationAmount = 0;
    if (immediate && currentPlan) {
      const daysRemaining = Math.ceil((organization.subscription.endDate - new Date()) / (1000 * 60 * 60 * 24));
      const totalDays = Math.ceil((organization.subscription.endDate - organization.subscription.startDate) / (1000 * 60 * 60 * 24));
      
      if (daysRemaining > 0) {
        const currentPrice = billingCycle === 'annual' ? currentPlan.pricing.annual : currentPlan.pricing.monthly;
        const newPrice = billingCycle === 'annual' ? newPlan.pricing.annual : newPlan.pricing.monthly;
        
        prorationAmount = (newPrice - currentPrice) * (daysRemaining / totalDays);
      }
    }
    
    // Update subscription
    const now = new Date();
    const startDate = immediate ? now : organization.subscription.startDate;
    const endDate = new Date(startDate);
    
    if (billingCycle === 'annual') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }
    
    organization.subscription = {
      plan: newPlanId,
      status: 'active',
      startDate,
      endDate,
      autoRenew: organization.subscription.autoRenew,
      nextBillingDate: endDate
    };
    
    // Update limits
    organization.subscription.maxUsers = newPlan.limits.users;
    organization.subscription.maxCourses = newPlan.limits.courses;
    organization.subscription.maxStorage = newPlan.limits.storage;
    
    // Update features
    organization.subscription.features = newPlan.features.map(feature => ({
      name: feature.name,
      enabled: feature.enabled,
      limit: feature.limit
    }));
    
    await organization.save();
    
    // Create payment for upgrade if proration exists
    if (prorationAmount > 0) {
      const payment = new Payment({
        organization: organizationId,
        user: req.user.id,
        type: 'upgrade',
        status: 'pending',
        amount: prorationAmount,
        totalAmount: prorationAmount,
        currency: newPlan.pricing.currency,
        billingCycle: billingCycle === 'annual' ? 'annual' : 'monthly',
        metadata: {
          description: `Upgrade to ${newPlan.name} plan`,
          notes: `Proration for immediate upgrade`
        }
      });
      
      await payment.save();
    }
    
    // Track analytics
    const analytics = new Analytics({
      organization: organizationId,
      user: req.user.id,
      type: 'business',
      category: 'subscription',
      action: 'plan_upgraded',
      value: prorationAmount,
      metadata: {
        fromPlan: currentPlan?.name || 'None',
        toPlan: newPlan.name,
        billingCycle,
        prorationAmount
      }
    });
    
    await analytics.save();
    
    res.status(200).json({
      success: true,
      data: {
        organization,
        prorationAmount,
        newPlan
      },
      message: 'Successfully upgraded subscription plan'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to upgrade subscription plan',
      error: error.message
    });
  }
};

// Cancel subscription
const cancelSubscription = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { reason, feedback } = req.body;
    
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    // Set subscription to cancelled
    organization.subscription.status = 'cancelled';
    organization.subscription.autoRenew = false;
    
    await organization.save();
    
    // Track analytics
    const analytics = new Analytics({
      organization: organizationId,
      user: req.user.id,
      type: 'business',
      category: 'subscription',
      action: 'subscription_cancelled',
      metadata: {
        reason,
        feedback,
        cancelledAt: new Date()
      }
    });
    
    await analytics.save();
    
    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: {
        endDate: organization.subscription.endDate,
        status: organization.subscription.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to cancel subscription',
      error: error.message
    });
  }
};

// Reactivate subscription
const reactivateSubscription = async (req, res) => {
  try {
    const { organizationId } = req.params;
    
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    if (organization.subscription.status !== 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Subscription is not cancelled'
      });
    }
    
    // Reactivate subscription
    organization.subscription.status = 'active';
    organization.subscription.autoRenew = true;
    
    await organization.save();
    
    // Track analytics
    const analytics = new Analytics({
      organization: organizationId,
      user: req.user.id,
      type: 'business',
      category: 'subscription',
      action: 'subscription_reactivated'
    });
    
    await analytics.save();
    
    res.status(200).json({
      success: true,
      message: 'Subscription reactivated successfully',
      data: {
        status: organization.subscription.status,
        endDate: organization.subscription.endDate
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to reactivate subscription',
      error: error.message
    });
  }
};

// Get subscription usage
const getSubscriptionUsage = async (req, res) => {
  try {
    const { organizationId } = req.params;
    
    const organization = await Organization.findById(organizationId)
      .populate('subscription.plan');
    
    if (!organization) {
      return res.status(404).json({
        success: false,
        message: 'Organization not found'
      });
    }
    
    const usage = {
      users: {
        current: organization.statistics.totalUsers,
        limit: organization.subscription.maxUsers,
        percentage: organization.subscription.maxUsers === -1 ? 0 : (organization.statistics.totalUsers / organization.subscription.maxUsers) * 100
      },
      courses: {
        current: organization.statistics.totalCourses,
        limit: organization.subscription.maxCourses,
        percentage: organization.subscription.maxCourses === -1 ? 0 : (organization.statistics.totalCourses / organization.subscription.maxCourses) * 100
      },
      storage: {
        current: 0, // This would need to be calculated from actual file storage
        limit: organization.subscription.maxStorage,
        percentage: 0
      }
    };
    
    res.status(200).json({
      success: true,
      data: usage,
      message: 'Subscription usage retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve subscription usage',
      error: error.message
    });
  }
};

// Get billing history
const getBillingHistory = async (req, res) => {
  try {
    const { organizationId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    
    const match = { organization: organizationId };
    if (status) {
      match.status = status;
    }
    
    const payments = await Payment.find(match)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'firstName lastName email');
    
    const total = await Payment.countDocuments(match);
    
    res.status(200).json({
      success: true,
      data: {
        payments,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total
        }
      },
      message: 'Billing history retrieved successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve billing history',
      error: error.message
    });
  }
};

module.exports = {
  getSubscriptionPlans,
  getOrganizationSubscription,
  subscribeToPlan,
  upgradeSubscription,
  cancelSubscription,
  reactivateSubscription,
  getSubscriptionUsage,
  getBillingHistory
};
