# 🚀 TaTa LMS - Quick Start Guide

## Get Your Platform Running in 5 Minutes!

This is your complete step-by-step guide to get TaTa LMS running.

---

## ⚡ Quick Setup (Do This Now)

### Step 1: Copy Environment Files (1 minute)

```bash
# Backend
cd backend
cp config.env.example config.env

# Frontend
cd ../frontend
cp env.example .env
```

### Step 2: Generate JWT Secret (30 seconds)

```bash
# Generate a secure secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output.

### Step 3: Edit Environment Files (2 minutes)

**Edit `backend/config.env`:**
```bash
nano config.env  # or use your editor
```

Set these required values:
```bash
DATABASE=mongodb://localhost:27017/tata_university_lms
JWT_SECRET=paste-your-generated-secret-here
PORT=5000
NODE_ENV=development
WS_URL=ws://localhost:5000
FRONTEND_URL=http://localhost:5173

# Email (Optional - can skip for now)
EMAIL_HOST=
EMAIL_USER=
EMAIL_PASS=

# Stripe (Optional - can skip for now)
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
```

**Edit `frontend/.env`:**
```bash
nano .env  # or use your editor
```

Set these values:
```bash
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
VITE_APP_NAME=TaTa LMS
```

### Step 4: Start Services (1 minute)

```bash
# Terminal 1: MongoDB
docker-compose up -d mongodb

# Terminal 2: Backend
cd backend
npm install
npm run dev

# Terminal 3: Frontend
cd frontend
npm install
npm run dev
```

### Step 5: Test (30 seconds)

1. Open browser to http://localhost:5173
2. Open browser console (F12)
3. You should see WebSocket connecting

---

## ✅ That's It! You're Running!

If everything started successfully, you'll see:

```
✅ MongoDB connection established
✅ Server is running on port 5000
✅ WebSocket server initialized
```

And in your browser console:
```
✅ WebSocket connected
```

---

## 🎯 Next Steps

### 1. Test Login

Use the seeded accounts:
- **Admin:** admin@tatauniversity.edu / Admin@123
- **Instructor:** john.smith@tatauniversity.edu / Instructor@123
- **Student:** michael.brown@tatauniversity.edu / Student@123

### 2. Seed Database (if needed)

```bash
cd backend
npm run seed  # Basic data
# OR
npm run seed:saas  # SaaS data with subscription plans
```

### 3. Configure Additional Services (Optional)

- **Stripe:** Follow `STRIPE_SETUP_GUIDE.md`
- **Email:** Follow `EMAIL_SETUP_GUIDE.md`

---

## 📚 Available Documentation

- **`SETUP_GUIDE.md`** - Detailed setup instructions
- **`STRIPE_SETUP_GUIDE.md`** - Payment integration
- **`EMAIL_SETUP_GUIDE.md`** - Email configuration
- **`REALTIME_NOTIFICATIONS_GUIDE.md`** - Notifications
- **`TESTING_CHECKLIST.md`** - Testing procedures
- **`DEPLOYMENT_CHECKLIST.md`** - Production deployment

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB Connection Failed
```bash
# Check if running
docker ps

# Restart
docker-compose restart mongodb
```

### WebSocket Not Connecting
1. Check `VITE_WS_URL` in frontend `.env`
2. Check backend is running
3. Check browser console for errors

### Module Not Found Errors
```bash
# Reinstall dependencies
cd backend && npm install
cd ../frontend && npm install
```

---

## 🎉 Success!

Your TaTa LMS is now running! 

**What's working:**
- ✅ Multi-tenant architecture
- ✅ Real-time WebSocket notifications
- ✅ JWT authentication
- ✅ Role-based access control
- ✅ Secure data isolation

**What's next:**
- Configure Stripe for payments
- Configure email service
- Test all features
- Deploy to production

**Happy coding! 🚀**

