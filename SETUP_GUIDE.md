# 🚀 TaTa LMS - Setup Guide

## Step-by-Step Setup Instructions

This guide will walk you through setting up your TaTa LMS for development and production.

---

## ✅ Step 1: Environment Configuration (COMPLETED)

We've created the necessary environment template files:

### Backend Configuration
- Created: `backend/config.env.example`
- Copy to: `backend/config.env`

```bash
cd backend
cp config.env.example config.env
nano config.env  # Edit with your values
```

### Frontend Configuration
- Created: `frontend/env.example`
- Copy to: `frontend/.env`

```bash
cd frontend
cp env.example .env
nano .env  # Edit with your values
```

---

## ✅ Step 2: Fix Documentation (COMPLETED)

- Updated: `backend/README.md`
  - Changed from MySQL to MongoDB
  - Added MongoDB setup instructions
  - Added login credentials

---

## ✅ Step 3: WebSocket Integration (COMPLETED)

Enhanced WebSocket functionality:

### Backend Improvements
- File: `backend/src/config/websocket.js`
- Added reconnection support
- Added user-specific messaging
- Added role-based broadcasting
- Better error handling

### Frontend Improvements
- File: `frontend/src/lib/websocket.ts`
- Fixed missing import (useState)
- Added automatic reconnection
- Better error handling
- Auto-subscribe to channels

---

## 📋 Step 4: Complete Environment Setup

### Configure Backend Environment

Edit `backend/config.env` with these values:

```bash
# Database - MongoDB
DATABASE=mongodb://localhost:27017/tata_university_lms

# JWT - Generate a secure secret
# Run: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=generate-a-secure-secret-here
JWT_EXPIRES_IN=90d

# Server
PORT=5000
NODE_ENV=development

# WebSocket
WS_URL=ws://localhost:5000

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:8080

# Email (Optional - for password resets, etc.)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Stripe (Get from https://dashboard.stripe.com/apikeys)
STRIPE_SECRET_KEY=sk_test_your_test_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_test_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Frontend URL
FRONTEND_URL=http://localhost:5173
```

### Configure Frontend Environment

Edit `frontend/.env` with these values:

```bash
# Backend API
VITE_API_URL=http://localhost:5000/api

# WebSocket
VITE_WS_URL=ws://localhost:5000

# App Info
VITE_APP_NAME=TaTa LMS
VITE_APP_VERSION=1.0.0

# Stripe (Public key only)
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_test_key_here
```

---

## 📋 Step 5: Install and Setup

### Backend Setup

```bash
cd backend
npm install

# Create your environment file
cp config.env.example config.env
# Edit config.env with your values

# Start MongoDB (choose one)
# Option 1: Local MongoDB
mongod

# Option 2: Docker
docker-compose up -d mongodb
```

### Frontend Setup

```bash
cd frontend
npm install

# Create your environment file
cp env.example .env
# Edit .env with your values
```

---

## 📋 Step 6: Seed Database (Optional)

```bash
cd backend

# Basic seed data
npm run seed

# OR SaaS data
npm run seed:saas
```

This will create test users:
- Admin: `admin@tatauniversity.edu` / `Admin@123`
- Instructor: `john.smith@tatauniversity.edu` / `Instructor@123`
- Student: `michael.brown@tatauniversity.edu` / `Student@123`

---

## 📋 Step 7: Start Development Servers

### Terminal 1: Backend
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
✅ WebSocket server initialized
Server is running on port 5000
```

### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

Access your app at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- API: http://localhost:5000/api
- WebSocket: ws://localhost:5000/ws

---

## 📋 Step 8: Test Real-Time Features

### Verify WebSocket Connection

1. Open browser console
2. Login to the app
3. You should see: `✅ WebSocket connected`

### Test Notifications

The WebSocket will auto-subscribe to:
- `notifications` channel
- `updates` channel

Backend can send notifications using:
```javascript
const { sendNotification } = require('./config/websocket');

// Send to specific user
sendNotification(userId, {
  title: 'New Assignment',
  message: 'You have a new assignment',
  type: 'assignment'
});

// Send to multiple users
const { notifyUsers } = require('./config/websocket');
notifyUsers([userId1, userId2], {
  title: 'Important Announcement',
  message: 'New course available',
  type: 'announcement'
});
```

---

## 🎯 Next Steps (To Complete)

### Priority 1: Payment Processing
1. Create Stripe account at https://stripe.com
2. Get test API keys
3. Add keys to `backend/config.env`
4. Test payment flow

### Priority 2: Email Service
1. Choose email provider (Gmail, SendGrid, AWS SES)
2. Configure SMTP settings in `backend/config.env`
3. Test email sending

### Priority 3: Multi-Tenancy Security
1. Add organization context middleware
2. Ensure data isolation
3. Test with multiple organizations

### Priority 4: Testing
1. Test all features end-to-end
2. Verify real-time notifications
3. Test payment flow
4. Load testing

### Priority 5: Production Deployment
1. Set up VPS or cloud server
2. Configure domain and SSL
3. Deploy with Docker
4. Set up monitoring

---

## 🔧 Configuration Summary

### Backend Environment Variables Required:
- ✅ DATABASE - MongoDB connection string
- ✅ JWT_SECRET - Secure JWT secret
- ✅ PORT - Server port (default: 5000)
- ✅ WS_URL - WebSocket URL
- ⚠️ EMAIL_* - Email configuration (optional)
- ⚠️ STRIPE_* - Payment configuration (optional)

### Frontend Environment Variables Required:
- ✅ VITE_API_URL - Backend API URL
- ✅ VITE_WS_URL - WebSocket URL
- ⚠️ VITE_STRIPE_PUBLISHABLE_KEY - Payment key (optional)

---

## 🐛 Troubleshooting

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
mongosh

# Or restart MongoDB
sudo systemctl restart mongod
```

### WebSocket Not Connecting
1. Check `VITE_WS_URL` in frontend `.env`
2. Check `WS_URL` in backend `config.env`
3. Check browser console for errors
4. Verify token is being sent

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

---

## 📞 Support

If you encounter issues:
1. Check the logs in `backend/logs/`
2. Check browser console for errors
3. Verify all environment variables are set
4. Ensure MongoDB is running
5. Check that ports 5000 and 5173 are available

---

## ✅ What's Been Completed

- [x] Created environment template files
- [x] Fixed database documentation
- [x] Enhanced WebSocket integration (backend & frontend)
- [x] Added reconnection support
- [x] Added user-specific messaging
- [x] Added role-based broadcasting

---

## ⏭️ What's Next

Continue with:
1. Stripe payment integration
2. Email service configuration
3. Multi-tenant middleware
4. Production deployment
5. Testing and verification

**You're now ready to test the WebSocket real-time features! 🎉**

