const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Subscription = require('../models/Subscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Organization = require('../models/Organization');
const User = require('../models/User');
const Payment = require('../models/Payment');

// Create Stripe checkout session for organization
const createCheckoutSession = async (req, res) => {
  try {
    const { planId, billingCycle = 'monthly', organizationId } = req.body;

    // Get organization (multi-tenant support)
    const organization = organizationId 
      ? await Organization.findById(organizationId)
      : req.organization;
    
    if (!organization) {
      return res.status(404).json({ 
        success: false,
        message: 'Organization not found' 
      });
    }

    // Get subscription plan
    const plan = await SubscriptionPlan.findById(planId);
    if (!plan || !plan.isActive) {
      return res.status(404).json({ 
        success: false,
        message: 'Subscription plan not found or inactive' 
      });
    }

    // Determine price based on billing cycle
    const price = billingCycle === 'annual' ? plan.pricing.annual : plan.pricing.monthly;
    const priceInCents = Math.round(price * 100);

    // Create Stripe customer if doesn't exist
    let stripeCustomerId = organization.subscription?.stripeCustomerId;
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: organization.contactInfo.email,
        name: organization.name,
        metadata: {
          organizationId: organization._id.toString(),
        }
      });
      stripeCustomerId = customer.id;
      
      // Save customer ID to organization
      organization.subscription.stripeCustomerId = stripeCustomerId;
      await organization.save();
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: plan.pricing.currency || 'usd',
            product_data: {
              name: plan.name,
              description: plan.description || `Subscription to ${plan.name} plan`,
            },
            unit_amount: priceInCents,
            recurring: {
              interval: billingCycle === 'annual' ? 'year' : 'month',
            },
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.FRONTEND_URL}/dashboard?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/pricing?canceled=true`,
      customer_email: organization.contactInfo.email,
      metadata: {
        organizationId: organization._id.toString(),
        planId: planId.toString(),
        planName: plan.name,
        billingCycle,
        userId: req.user?._id.toString()
      },
      allow_promotion_codes: true,
    });

    res.json({ 
      success: true,
      sessionId: session.id, 
      url: session.url 
    });
  } catch (error) {
    console.error('Stripe checkout error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Payment processing failed', 
      error: error.message 
    });
  }
};

// Handle Stripe webhook
const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object);
        break;
      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;
      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;
      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;
      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    res.status(500).json({ error: 'Webhook handler failed' });
  }
};

// Handle successful checkout
const handleCheckoutCompleted = async (session) => {
  try {
    const { organizationId, planId, planName, billingCycle } = session.metadata;
    
    if (!organizationId || !planId) {
      console.error('Missing metadata in checkout session');
      return;
    }

    // Get the full subscription from Stripe
    const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription);

    // Update organization subscription
    const organization = await Organization.findById(organizationId);
    if (!organization) {
      console.error('Organization not found:', organizationId);
      return;
    }

    const now = new Date();
    const endDate = new Date(stripeSubscription.current_period_end * 1000);

    // Update organization subscription
    organization.subscription = {
      ...organization.subscription,
      plan: planId,
      status: 'active',
      startDate: new Date(stripeSubscription.current_period_start * 1000),
      endDate: endDate,
      autoRenew: true,
      nextBillingDate: endDate,
      stripeCustomerId: stripeSubscription.customer
    };

    // Update plan limits from SubscriptionPlan
    const plan = await SubscriptionPlan.findById(planId);
    if (plan) {
      organization.subscription.maxUsers = plan.limits.users;
      organization.subscription.maxCourses = plan.limits.courses;
      organization.subscription.maxStorage = plan.limits.storage;
      organization.subscription.features = plan.features;
      organization.billing.monthlyPrice = plan.pricing.monthly;
      organization.billing.annualPrice = plan.pricing.annual;
    }

    await organization.save();

    // Create payment record
    const payment = new Payment({
      organization: organizationId,
      user: session.metadata.userId,
      type: 'subscription',
      status: 'completed',
      amount: stripeSubscription.items.data[0].price.unit_amount / 100,
      currency: stripeSubscription.currency,
      stripePaymentIntentId: session.payment_intent,
      subscription: {
        plan: planId,
        startDate: organization.subscription.startDate,
        endDate: organization.subscription.endDate,
      },
      metadata: {
        description: `Subscription to ${planName} (${billingCycle})`,
        stripeSessionId: session.id,
      }
    });

    await payment.save();

    console.log(`✅ Organization ${organizationId} subscribed to ${planName}`);
  } catch (error) {
    console.error('Error handling checkout completed:', error);
  }
};

// Handle successful payment (recurring)
const handlePaymentSucceeded = async (invoice) => {
  try {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const organization = await Organization.findOne({
      'subscription.stripeCustomerId': subscription.customer
    });

    if (organization) {
      // Update organization subscription dates
      organization.subscription.endDate = new Date(subscription.current_period_end * 1000);
      organization.subscription.nextBillingDate = organization.subscription.endDate;
      organization.subscription.status = 'active';
      await organization.save();

      // Create payment record
      const payment = new Payment({
        organization: organization._id,
        type: 'recurring',
        status: 'completed',
        amount: invoice.amount_paid / 100,
        currency: invoice.currency,
        stripeInvoiceId: invoice.id,
        subscription: {
          plan: organization.subscription.plan,
          periodStart: new Date(subscription.current_period_start * 1000),
          periodEnd: new Date(subscription.current_period_end * 1000),
        },
        metadata: {
          description: 'Recurring subscription payment',
        }
      });

      await payment.save();
      console.log(`✅ Recurring payment succeeded for organization ${organization._id}`);
    }
  } catch (error) {
    console.error('Error handling payment succeeded:', error);
  }
};

// Handle failed payment
const handlePaymentFailed = async (invoice) => {
  try {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const organization = await Organization.findOne({
      'subscription.stripeCustomerId': subscription.customer
    });

    if (organization) {
      organization.subscription.status = 'past_due';
      await organization.save();

      // Create payment record for failed payment
      const payment = new Payment({
        organization: organization._id,
        type: 'recurring',
        status: 'failed',
        amount: invoice.amount_due / 100,
        currency: invoice.currency,
        stripeInvoiceId: invoice.id,
        metadata: {
          description: 'Subscription payment failed',
          attemptCount: invoice.attempt_count,
        }
      });

      await payment.save();
      console.log(`⚠️ Payment failed for organization ${organization._id}`);
    }
  } catch (error) {
    console.error('Error handling payment failed:', error);
  }
};

// Handle subscription cancellation
const handleSubscriptionDeleted = async (stripeSubscription) => {
  try {
    const organization = await Organization.findOne({
      'subscription.stripeCustomerId': stripeSubscription.customer
    });

    if (organization) {
      organization.subscription.status = 'cancelled';
      organization.subscription.autoRenew = false;
      await organization.save();

      console.log(`⚠️ Subscription cancelled for organization ${organization._id}`);
    }
  } catch (error) {
    console.error('Error handling subscription deleted:', error);
  }
};

// Get organization's subscription status
const getSubscriptionStatus = async (req, res) => {
  try {
    const organization = req.organization;
    
    if (!organization) {
      return res.status(404).json({ 
        success: false,
        message: 'Organization not found' 
      });
    }

    // Get current subscription plan details
    const plan = await SubscriptionPlan.findById(organization.subscription.plan);

    res.json({
      success: true,
      hasSubscription: organization.subscription.status !== 'trial' || organization.subscription.status !== 'expired',
      status: organization.subscription.status,
      plan: plan ? {
        id: plan._id,
        name: plan.name,
        type: plan.type
      } : null,
      currentPeriodStart: organization.subscription.startDate,
      currentPeriodEnd: organization.subscription.endDate,
      nextBillingDate: organization.subscription.nextBillingDate,
      autoRenew: organization.subscription.autoRenew,
      limits: {
        users: {
          current: organization.statistics.totalUsers,
          max: organization.subscription.maxUsers
        },
        courses: {
          current: organization.statistics.totalCourses,
          max: organization.subscription.maxCourses
        },
        storage: {
          max: organization.subscription.maxStorage
        }
      }
    });
  } catch (error) {
    console.error('Get subscription status error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to get subscription status' 
    });
  }
};

// Cancel subscription (for organization)
const cancelSubscription = async (req, res) => {
  try {
    const organization = req.organization;
    
    if (!organization) {
      return res.status(404).json({ 
        success: false,
        message: 'Organization not found' 
      });
    }

    if (organization.subscription.status !== 'active') {
      return res.status(400).json({ 
        success: false,
        message: 'No active subscription to cancel' 
      });
    }

    // Cancel in Stripe (at period end)
    if (organization.subscription.stripeCustomerId) {
      const subscriptions = await stripe.subscriptions.list({
        customer: organization.subscription.stripeCustomerId,
        limit: 1
      });

      if (subscriptions.data.length > 0) {
        await stripe.subscriptions.update(subscriptions.data[0].id, {
          cancel_at_period_end: true
        });
      }
    }

    // Update organization
    organization.subscription.autoRenew = false;
    await organization.save();

    res.json({ 
      success: true,
      message: 'Subscription will be canceled at the end of the billing period',
      endDate: organization.subscription.endDate
    });
  } catch (error) {
    console.error('Cancel subscription error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Failed to cancel subscription',
      error: error.message 
    });
  }
};

module.exports = {
  createCheckoutSession,
  handleWebhook,
  getSubscriptionStatus,
  cancelSubscription
};
