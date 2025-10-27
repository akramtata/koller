# 📧 Email Service Configuration Guide

## Complete Email Setup for TaTa LMS

This guide will help you configure email functionality for password resets, notifications, and more.

---

## Why Configure Email?

Email is needed for:
- 📨 Password reset functionality
- 📧 Account verification
- 📬 Course enrollment notifications
- 📥 Assignment submission confirmations
- 📊 Grade notifications
- 🔔 Important announcements

---

## Email Provider Options

### Option 1: Gmail (Easiest for Development)

**Pros:**
- Free
- Easy to set up
- Familiar interface

**Cons:**
- Daily sending limits (500 emails/day)
- Not ideal for production
- Requires app password

### Option 2: SendGrid (Recommended for Production)

**Pros:**
- 100 free emails/day forever
- Professional service
- Good deliverability
- Free tier available

**Cons:**
- Requires sign up

### Option 3: AWS SES

**Pros:**
- Very cheap (pay per email)
- Scalable
- Professional

**Cons:**
- More complex setup
- Requires AWS account

---

## Method 1: Gmail Setup

### Step 1: Enable App Password

1. Go to your Google Account: https://myaccount.google.com
2. Click **Security** on the left
3. Under **Signing in to Google**, enable **2-Step Verification**
4. Then click **App passwords**
5. Select **Mail** and **Other (Custom name)**
6. Enter "TaTa LMS" as the name
7. Click **Generate**
8. Copy the 16-character password (you'll need this)

### Step 2: Configure Environment Variables

Edit `backend/config.env`:

```bash
# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-16-character-app-password
EMAIL_FROM=your-email@gmail.com
```

**Important Notes:**
- Use the 16-character app password, NOT your regular Gmail password
- Don't share this password
- Keep it secure

### Step 3: Test Email Sending

```bash
# Test email sending in Node.js console
cd backend
node
```

```javascript
const emailService = require('./src/utils/emailService');

emailService.sendWelcomeEmail({
  email: 'test@example.com',
  firstName: 'Test',
  lastName: 'User'
}).then(result => {
  console.log('Email sent:', result);
});
```

---

## Method 2: SendGrid Setup

### Step 1: Create SendGrid Account

1. Go to https://sendgrid.com
2. Click **Start for free**
3. Sign up with your email
4. Verify your email

### Step 2: Create API Key

1. In SendGrid Dashboard, go to **Settings** → **API Keys**
2. Click **Create API Key**
3. Name it: "TaTa LMS"
4. Give **Full Access** or **Mail Send** permissions
5. Click **Create & View**
6. **Copy the API key immediately** (you won't see it again)

### Step 3: Configure Environment Variables

Edit `backend/config.env`:

```bash
# Email Configuration (SendGrid)
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASS=your_sendgrid_api_key
EMAIL_FROM=your-verified-email@domain.com
```

**Notes:**
- Use `apikey` as the username
- Use your API key as the password
- The EMAIL_FROM address must be verified in SendGrid

### Step 4: Verify Sender

1. Go to **Settings** → **Sender Authentication**
2. Click **Verify a Single Sender**
3. Enter your email and verify it
4. Use this email in `EMAIL_FROM`

### Step 5: Test

Same as Gmail test above.

---

## Method 3: AWS SES Setup

### Step 1: Create AWS Account

1. Go to https://aws.amazon.com
2. Create account (if you don't have one)
3. Navigate to **SES** (Simple Email Service)

### Step 2: Verify Email Address

1. In SES Console, click **Verified identities**
2. Click **Create identity**
3. Select **Email address**
4. Enter your email
5. Verify your email by clicking the link sent to you

### Step 3: Get SMTP Credentials

1. In SES Console, click **SMTP settings**
2. Click **Create SMTP credentials**
3. Choose IAM user name (e.g., "smtp-credentials")
4. Click **Create**
5. **Download the credentials** (you won't see them again)

### Step 4: Configure Environment Variables

Edit `backend/config.env`:

```bash
# Email Configuration (AWS SES)
EMAIL_HOST=email-smtp.us-east-1.amazonaws.com  # Use your region
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-aws-smtp-username
EMAIL_PASS=your-aws-smtp-password
EMAIL_FROM=your-verified-email@domain.com
```

### Step 5: Exit Sandbox (Important!)

By default, SES is in sandbox mode (can only send to verified emails).

To exit sandbox:
1. In SES Console, go to **Account dashboard**
2. Click **Request production access**
3. Fill out the form
4. Wait for approval (usually 24 hours)

---

## Testing Email Configuration

### Test Script

Create `backend/test-email.js`:

```javascript
require('dotenv').config({ path: './config.env' });
const emailService = require('./src/utils/emailService');

async function testEmail() {
  try {
    const result = await emailService.sendEmail({
      to: 'your-email@example.com',
      subject: 'Test Email from TaTa LMS',
      html: '<h1>This is a test email!</h1><p>If you received this, email is working correctly.</p>'
    });
    
    console.log('✅ Email sent successfully:', result);
  } catch (error) {
    console.error('❌ Email test failed:', error.message);
  }
  
  process.exit();
}

testEmail();
```

Run the test:
```bash
cd backend
node test-email.js
```

### Test from Console

```bash
# Start the application
npm run dev

# In another terminal, test API
curl -X POST http://localhost:5000/api/test/email \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"to": "test@example.com"}'
```

---

## Environment Variables Summary

### Required Variables

```bash
# Backend
EMAIL_HOST=smtp.gmail.com  # or your provider's SMTP host
EMAIL_PORT=587             # usually 587 for TLS
EMAIL_SECURE=false         # true for SSL (port 465), false for TLS (port 587)
EMAIL_USER=your-email@domain.com
EMAIL_PASS=your-password-or-api-key
EMAIL_FROM=your-email@domain.com  # Display name and email

# Frontend (already configured)
FRONTEND_URL=http://localhost:5173  # or your production URL
```

### Variables by Provider

| Provider | EMAIL_HOST | EMAIL_PORT | EMAIL_SECURE | EMAIL_USER | EMAIL_PASS |
|----------|-----------|-----------|-------------|-----------|-----------|
| Gmail | smtp.gmail.com | 587 | false | your@gmail.com | app password |
| SendGrid | smtp.sendgrid.net | 587 | false | apikey | API key |
| AWS SES | email-smtp.REGION.amazonaws.com | 587 | false | SMTP username | SMTP password |
| Outlook | smtp-mail.outlook.com | 587 | false | your@outlook.com | password |
| Custom | your-smtp-host | 587/465 | true/false | username | password |

---

## Troubleshooting

### Email Not Sending

**Problem:** No error but email not received

**Solutions:**
1. Check spam folder
2. Verify sender email is correct
3. Check email provider logs
4. Verify credentials are correct
5. Check firewall/antivirus blocking SMTP

### Authentication Failed

**Problem:** "Invalid login" or "Authentication failed"

**Solutions:**
1. Double-check email and password
2. For Gmail, use app password (not regular password)
3. For SendGrid, use `apikey` as username
4. Verify port and security settings

### Connection Timeout

**Problem:** "Connection timeout" error

**Solutions:**
1. Check firewall settings
2. Verify SMTP host is correct
3. Check if port is blocked
4. Try different port (465 vs 587)

### TLS/SSL Issues

**Problem:** "TLS error" or "certificate verification failed"

**Solutions:**
1. Set `EMAIL_SECURE` correctly
2. Verify port matches security setting
3. Port 587 = TLS (EMAIL_SECURE=false)
4. Port 465 = SSL (EMAIL_SECURE=true)

---

## Production Best Practices

### 1. Use Environment Variables

Never hardcode credentials:
```bash
# ❌ Bad
EMAIL_PASS=my-password-in-code

# ✅ Good
EMAIL_PASS=${EMAIL_PASS_FROM_SECRETS}
```

### 2. Use Proper FROM Address

Include your domain:
```bash
EMAIL_FROM="TaTa LMS <noreply@yourdomain.com>"
```

### 3. Monitor Email Deliverability

- Check email provider dashboard regularly
- Monitor bounce rates
- Watch for spam reports
- Use DKIM/SPF records for your domain

### 4. Set Up SPF/DKIM (Production)

For better deliverability:

**SPF Record** (DNS):
```
TXT @ v=spf1 include:_spf.google.com ~all
```

**DKIM** (Set up in email provider dashboard)

### 5. Use Transactional Email Service

For production with high volume:
- **SendGrid**: 100 free/day
- **Postmark**: $10/month for 10,000
- **Mailgun**: 5,000 free/month
- **AWS SES**: $0.10 per 1,000

---

## Quick Reference

### Gmail Quick Setup
```bash
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-16-char-app-password
```

### SendGrid Quick Setup
```bash
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=apikey
EMAIL_PASS=SG.your-api-key
```

### Test Configuration
```bash
cd backend
node -e "require('./src/utils/emailService').sendEmail({to: 'test@test.com', subject: 'Test', html: 'Test'})"
```

---

## Next Steps

After configuring email:

1. **Test password reset flow**
2. **Configure email templates** (optional - current inline templates work)
3. **Set up email monitoring** for production
4. **Verify SPF/DKIM** for domain authentication

---

**Your email service is now ready! 📧**

For questions or issues, check the troubleshooting section above.

