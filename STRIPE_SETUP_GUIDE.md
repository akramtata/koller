# 💳 Stripe Payment Integration - Setup Guide

## Complete Stripe Integration for TaTa LMS

This guide will walk you through setting up Stripe payments for your multi-tenant SaaS platform.

---

## 📋 Prerequisites

- Stripe account (create at https://stripe.com)
- Backend running with MongoDB
- Environment variables configured

---

## Step 1: Create Stripe Account

1. Go to https://stripe.com
2. Click "Start now" or "Get started"
3. Sign up with your email
4. Verify your email address

---

## Step 2: Get API Keys (Test Mode)

### For Development

1. Log into Stripe Dashboard
2. Click **Developers** → **API keys**
3. You'll see:
   - **Publishable key** (starts with `pk_test_`)
   - **Secret key** (starts with `sk_test_`, click "Reveal test key")

4. Copy both keys

### For Production

1. Toggle to **LIVE** mode in dashboard
2. Get live keys (starts with `pk_live_` and `sk_live_`)
3. **⚠️ Important:** Never commit live keys to git

---

## Step 3: Configure Environment Variables

### Backend Configuration

Edit `backend/config.env`:

```bash
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_test_secret_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Frontend URL (for redirects)
FRONTEND_URL=http://localhost:5173
```

### Frontend Configuration

Edit `frontend/.env`:

```bash
# Stripe Publishable Key (for frontend payment forms)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_test_publishable_key_here
```

---

## Step 4: Set Up Webhook Endpoint

### 4.1 Create Webhook in Stripe Dashboard

1. Go to **Developers** → **Webhooks**
2. Click **"Add endpoint"**
3. Enter endpoint URL:
   - **Development:** `http://localhost:5000/api/payments/webhook`
   - **Production:** `https://yourdomain.com/api/payments/webhook`
4. Select events to listen for:
   - ✅ `checkout.session.completed`
   - ✅ `invoice.payment_succeeded`
   - ✅ `invoice.payment_failed`
   - ✅ `customer.subscription.deleted`
   - ✅ `customer.subscription.updated`
5. Click **"Add endpoint"**

### 4.2 Get Webhook Secret

1. After creating webhook, click on it
2. Find **"Signing secret"** section
3. Click **"Reveal"** and copy the secret
4. Add to `backend/config.env`:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
   ```

### 4.3 Test Webhook (Development)

For local testing with Stripe webhooks, you need to use Stripe CLI:

1. **Install Stripe CLI:**
   ```bash
   # macOS
   brew install stripe/stripe-cli/stripe
   
   # Linux
   wget https://github.com/stripe/stripe-cli/releases/latest/download/stripe_Linux_x86_64.tar.gz
   tar -xvf stripe_Linux_x86_64.tar.gz
   sudo mv stripe /usr/local/bin/
   
   # Windows
   # Download from: https://github.com/stripe/stripe-cli/releases
   ```

2. **Login to Stripe:**
   ```bash
   stripe login
   ```

3. **Forward webhooks to local server:**
   ```bash
   stripe listen --forward-to localhost:5000/api/payments/webhook
   ```

4. This will give you a webhook signing secret that starts with `whsec_`
5. Copy this and add to `backend/config.env`:
   ```bash
   STRIPE_WEBHOOK_SECRET=whsec_generated_secret_here
   ```

---

## Step 5: Test Payment Flow

### 5.1 Create Test Subscription Plan

```bash
# Seed the database with subscription plans
cd backend
npm run seed:saas
```

This creates 4 subscription plans:
- Starter ($29/month)
- Professional ($79/month)
- Enterprise ($199/month)
- Enterprise Plus (Custom)

### 5.2 Test Checkout Flow

1. Start your servers:
   ```bash
   # Terminal 1: Backend
   cd backend && npm run dev
   
   # Terminal 2: Frontend
   cd frontend && npm run dev
   
   # Terminal 3: Stripe CLI (if testing webhooks locally)
   stripe listen --forward-to localhost:5000/api/payments/webhook
   ```

2. Create an organization:
   ```bash
   POST http://localhost:5000/api/organizations
   {
     "name": "Test University",
     "type": "university",
     "contactInfo": {
       "email": "test@university.com"
     }
   }
   ```

3. Create checkout session:
   ```bash
   POST http://localhost:5000/api/payments/create-checkout-session
   {
     "planId": "subscription_plan_id_here",
     "billingCycle": "monthly",
     "organizationId": "organization_id_here"
   }
   ```

4. Use test card from Stripe:
   - **Success:** `4242 4242 4242 4242`
   - **Decline:** `4000 0000 0000 0002`
   - Any future expiry date (e.g., 12/25)
   - Any 3-digit CVC

---

## Step 6: API Endpoints Reference

### Create Checkout Session

**Endpoint:** `POST /api/payments/create-checkout-session`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Body:**
```json
{
  "planId": "subscription_plan_id",
  "billingCycle": "monthly",
  "organizationId": "optional_org_id"
}
```

**Response:**
```json
{
  "success": true,
  "sessionId": "cs_test_...",
  "url": "https://checkout.stripe.com/..."
}
```

### Get Subscription Status

**Endpoint:** `GET /api/payments/subscription-status`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "hasSubscription": true,
  "status": "active",
  "plan": {
    "id": "...",
    "name": "Professional",
    "type": "professional"
  },
  "currentPeriodStart": "2024-01-01T00:00:00Z",
  "currentPeriodEnd": "2024-02-01T00:00:00Z",
  "autoRenew": true,
  "limits": {
    "users": { "current": 150, "max": 500 },
    "courses": { "current": 20, "max": 50 },
    "storage": { "max": 25600 }
  }
}
```

### Cancel Subscription

**Endpoint:** `POST /api/payments/cancel-subscription`

**Headers:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Response:**
```json
{
  "success": true,
  "message": "Subscription will be canceled at the end of the billing period",
  "endDate": "2024-02-01T00:00:00Z"
}
```

### Webhook Endpoint

**Endpoint:** `POST /api/payments/webhook`

**Note:** Used by Stripe to notify your server of payment events.

**Events Handled:**
- `checkout.session.completed` - New subscription
- `invoice.payment_succeeded` - Recurring payment succeeded
- `invoice.payment_failed` - Payment failed
- `customer.subscription.deleted` - Subscription cancelled

---

## Step 7: Production Setup

### 7.1 Switch to Live Mode

1. Get live API keys from Stripe Dashboard
2. Update `backend/config.env`:
   ```bash
   STRIPE_SECRET_KEY=sk_live_your_live_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_production_webhook_secret
   FRONTEND_URL=https://yourdomain.com
   ```

3. Update `frontend/.env`:
   ```bash
   VITE_STRIPE_PUBLISHABLE_KEY=pk_live_your_live_publishable_key
   ```

### 7.2 Configure Production Webhook

1. In Stripe Dashboard, add webhook endpoint:
   - URL: `https://yourdomain.com/api/payments/webhook`
   - Events: Same as test mode
2. Get webhook signing secret and update environment

### 7.3 Enable HTTPS

Ensure your site is served over HTTPS (required for Stripe)

---

## Troubleshooting

### Webhook Not Working

**Problem:** Webhook events not being received

**Solution:**
1. Check webhook secret is correct
2. Verify endpoint URL is accessible
3. Check Stripe Dashboard → Webhooks for event logs
4. Test with Stripe CLI (development)

### Payment Not Processing

**Problem:** Checkout fails or returns error

**Solution:**
1. Verify API keys are correct (test vs live)
2. Check organization exists in database
3. Verify subscription plan is active
4. Check Stripe Dashboard for error logs

### Subscription Not Updating

**Problem:** Organization subscription status not updating

**Solution:**
1. Check webhook is properly configured
2. Verify webhook endpoint is accessible
3. Check server logs for errors
4. Verify MongoDB connection

---

## Security Best Practices

1. **Never commit API keys to git**
2. **Use environment variables** for all keys
3. **Rotate secrets regularly** in production
4. **Use HTTPS** for all webhook endpoints
5. **Verify webhook signatures** (already implemented)
6. **Monitor Stripe Dashboard** for suspicious activity

---

## Testing Checklist

- [ ] Stripe account created
- [ ] Test API keys configured
- [ ] Webhook endpoint configured
- [ ] Stripe CLI forwarding webhooks (development)
- [ ] Test card works
- [ ] Subscription created in database
- [ ] Organization limits updated
- [ ] Payment records created
- [ ] Recurring payment webhooks received
- [ ] Cancellation works correctly

---

## Next Steps

After Stripe is configured:

1. **Configure Email Service** (for receipts, notifications)
2. **Add Real-Time Notifications** (WebSocket for payment updates)
3. **Implement Usage Tracking** (monitor subscription limits)
4. **Set Up Analytics** (revenue tracking, MRR, ARR)

---

## Need Help?

- **Stripe Documentation:** https://stripe.com/docs
- **Stripe Support:** https://support.stripe.com
- **Test Cards:** https://stripe.com/docs/testing

---

**Your Stripe integration is ready! 🎉**

Start accepting payments by following the steps above.

