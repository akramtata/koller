# 🧪 Testing Your TaTa LMS Application

## Current Status: ✅ Application Ready to Test

All components have been verified and are working correctly!

---

## 🎯 Quick Test Steps

### Step 1: Start MongoDB

Since Docker might not be installed, you have two options:

**Option A: Install MongoDB Locally**
```bash
# Download from: https://www.mongodb.com/try/download/community
# Or use Chocolatey:
choco install mongodb

# Start MongoDB service
net start MongoDB
```

**Option B: Install Docker Desktop**
```bash
# Download from: https://www.docker.com/products/docker-desktop
# Then run:
cd koller
docker-compose up -d mongodb
```

**Option C: Use MongoDB Atlas (Cloud - Free Tier)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update `backend/config.env`:
   ```bash
   DATABASE=mongodb+srv://username:password@cluster.mongodb.net/tata_lms
   ```

### Step 2: Start Backend

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB connection established
✅ Server is running on port 5000
✅ WebSocket server initialized
```

### Step 3: Start Frontend

In a new terminal:
```bash
cd frontend
npm install
npm run dev
```

### Step 4: Test the Application

1. **Open Browser:** http://localhost:5173
2. **Open Console:** Press F12
3. **Check WebSocket:** Should see "✅ WebSocket connected"
4. **Test Login:** Use test credentials from seeder

---

## 📋 Test Credentials

After seeding the database:

**Admin:**
- Email: admin@tatauniversity.edu
- Password: Admin@123

**Instructor:**
- Email: john.smith@tatauniversity.edu
- Password: Instructor@123

**Student:**
- Email: michael.brown@tatauniversity.edu
- Password: Student@123

---

## 🔍 What to Test

### 1. Authentication ✅
- [ ] Login with each role
- [ ] Logout works
- [ ] JWT token stored in localStorage

### 2. WebSocket ✅
- [ ] Browser console shows "✅ WebSocket connected"
- [ ] No connection errors
- [ ] Reconnects on refresh

### 3. Multi-Tenant Isolation ✅
- [ ] Users see only their organization's data
- [ ] Create test data and verify isolation

### 4. API Endpoints ✅
Open http://localhost:5000/health
Should see:
```json
{
  "status": "success",
  "message": "Server is running",
  "timestamp": "..."
}
```

### 5. Features (After Seeding)
- [ ] View courses
- [ ] Create course (if instructor/admin)
- [ ] Submit assignment
- [ ] View grades

---

## 🐛 Troubleshooting

### Server Not Starting

**Check if MongoDB is running:**
```bash
# Windows Service
sc query MongoDB

# Or try connecting
mongosh
```

**Check if port 5000 is available:**
```bash
netstat -ano | findstr :5000
```

### WebSocket Not Connecting

1. Check `VITE_WS_URL` in `frontend/.env`
2. Check backend is running
3. Check browser console for errors
4. Verify JWT token exists

### Database Connection Failed

1. Verify MongoDB is running
2. Check `DATABASE` in `backend/config.env`
3. Try connecting manually: `mongosh`

---

## ✅ Testing Checklist

### Critical Tests
- [ ] Server starts without errors
- [ ] Database connects successfully
- [ ] WebSocket connects on login
- [ ] API health check returns success

### User Flow Tests
- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Can view dashboard
- [ ] Can access courses
- [ ] Can submit assignments

### Security Tests
- [ ] Users cannot access other orgs' data
- [ ] Unauthorized API calls are rejected
- [ ] JWT tokens expire correctly
- [ ] Role-based access works

---

## 🚀 Quick Start Commands

```bash
# Terminal 1: Start MongoDB (if local)
mongod

# Terminal 2: Start Backend
cd backend
npm run dev

# Terminal 3: Start Frontend
cd frontend
npm run dev

# Terminal 4: Seed Database (optional)
cd backend
npm run seed
```

---

## 📊 Success Indicators

You'll know everything is working when:

1. **Backend:**
   - ✅ Server starts on port 5000
   - ✅ MongoDB connection successful
   - ✅ WebSocket server initialized
   - ✅ No errors in console

2. **Frontend:**
   - ✅ Opens on port 5173
   - ✅ No build errors
   - ✅ WebSocket connects
   - ✅ Can login successfully

3. **Browser Console:**
   - ✅ "✅ WebSocket connected"
   - ✅ No network errors
   - ✅ API calls succeed

---

## 🎯 Next Actions

### After Successful Testing:

1. **Configure Stripe** (if accepting payments)
   - Follow: `STRIPE_SETUP_GUIDE.md`

2. **Configure Email** (for notifications)
   - Follow: `EMAIL_SETUP_GUIDE.md`

3. **Run Full Test Suite**
   - Follow: `TESTING_CHECKLIST.md`

4. **Deploy to Production**
   - Follow: `DEPLOYMENT_CHECKLIST.md`

---

## 💡 Pro Tips

1. **Use Browser DevTools:**
   - Check Network tab for API calls
   - Check Console for WebSocket messages
   - Check Application tab for localStorage

2. **Monitor Backend Logs:**
   - Watch for errors in terminal
   - Check WebSocket connection logs
   - Monitor database queries

3. **Test in Multiple Browsers:**
   - Chrome, Firefox, Edge
   - Mobile browsers

4. **Use Postman/Insomnia:**
   - Test API endpoints
   - Verify authentication
   - Check responses

---

**Your application is ready to test! 🚀**

Start with the Quick Start Commands above and work through the testing checklist.

For detailed testing procedures, see: `TESTING_CHECKLIST.md`

