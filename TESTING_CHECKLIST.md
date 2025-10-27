# 🧪 TaTa LMS - Complete Testing Checklist

## Testing Guide for Production Readiness

This comprehensive checklist will help you verify that all features are working correctly before launch.

---

## ✅ Pre-Testing Setup

### Before You Start

1. **Configure Environment**
   ```bash
   cd backend && cp config.env.example config.env
   cd ../frontend && cp env.example .env
   # Edit both files with your values
   ```

2. **Start Services**
   ```bash
   # Terminal 1: MongoDB
   docker-compose up -d mongodb
   
   # Terminal 2: Backend
   cd backend && npm run dev
   
   # Terminal 3: Frontend
   cd frontend && npm run dev
   ```

3. **Verify Services Running**
   - Backend: http://localhost:5000
   - Frontend: http://localhost:5173
   - MongoDB: Check Docker container

---

## 📋 Testing Checklist

### 1. Authentication & Authorization ✅

#### User Registration
- [ ] Can create new user account
- [ ] Email validation works
- [ ] Password requirements enforced
- [ ] Duplicate email prevented
- [ ] Organization assignment works

#### User Login
- [ ] Login with correct credentials succeeds
- [ ] Login with wrong credentials fails
- [ ] Login stores JWT token
- [ ] Token expiration works (after 90 days)
- [ ] Logout clears session

#### Password Reset
- [ ] Request password reset sends email
- [ ] Reset link works
- [ ] Password can be changed
- [ ] Old password stops working

**Test Accounts:**
```
Admin: admin@tatauniversity.edu / Admin@123
Instructor: john.smith@tatauniversity.edu / Instructor@123
Student: michael.brown@tatauniversity.edu / Student@123
```

---

### 2. Multi-Tenant Security ✅

#### Organization Isolation
- [ ] User from Org A cannot see Org B's data
- [ ] Courses isolated by organization
- [ ] Users isolated by organization
- [ ] Assignments isolated by organization

**Test:**
1. Create two organizations
2. Create users in each
3. Login as user from Org A
4. Try to access Org B's courses → Should fail/return empty

#### Middleware Tests
- [ ] `setOrganizationContext` loads organization
- [ ] `checkOrganizationAccess` blocks unauthorized access
- [ ] `checkUserLimit` prevents exceeding limits
- [ ] `checkCourseLimit` prevents exceeding limits

---

### 3. WebSocket Real-Time Features ✅

#### Connection
- [ ] WebSocket connects on login
- [ ] Connection shows in browser console
- [ ] Auto-reconnects on disconnect
- [ ] Handles multiple tabs gracefully

#### Notifications
- [ ] Receive assignment notifications
- [ ] Receive grade notifications
- [ ] Receive exam reminders
- [ ] Receive payment confirmations
- [ ] Notification UI displays correctly

**Test:**
```javascript
// In backend console
const { sendNotification } = require('./src/config/websocket');
sendNotification('userId', { type: 'test', message: 'Test' });
// Should appear in frontend
```

#### Broadcasting
- [ ] Broadcast to all users works
- [ ] Broadcast to role works
- [ ] Broadcast to admins works

---

### 4. Payment & Subscriptions ✅

#### Stripe Integration
- [ ] Can create checkout session
- [ ] Stripe checkout page loads
- [ ] Test payment succeeds
- [ ] Webhook receives events
- [ ] Organization subscription updates
- [ ] Limits updated based on plan

#### Subscription Management
- [ ] View current subscription
- [ ] Cancel subscription
- [ ] Renew subscription
- [ ] Upgrade subscription
- [ ] Downgrade subscription

**Test Cards:**
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 0002`

#### Payment Limits
- [ ] User limit enforced
- [ ] Course limit enforced
- [ ] Storage limit enforced
- [ ] Feature gating works

---

### 5. Email Functionality ✅

#### Email Service
- [ ] Welcome email sends
- [ ] Password reset email sends
- [ ] Course enrollment email sends
- [ ] Grade notification email sends
- [ ] Subscription confirmation sends

**Test:**
```bash
cd backend
node -e "require('./src/utils/emailService').sendWelcomeEmail({email:'test@test.com',firstName:'Test'});"
```

---

### 6. Course Management ✅

#### Course Creation
- [ ] Admin can create course
- [ ] Instructor can create course
- [ ] Student cannot create course
- [ ] Course isolated to organization

#### Course Access
- [ ] Enrolled students can access
- [ ] Unenrolled students cannot access
- [ ] Instructors can access their courses
- [ ] Admins can access all courses

#### Course Enrollment
- [ ] Students can enroll
- [ ] Enrollments tracked correctly
- [ ] Enrollment limit enforced
- [ ] Enrollment emails sent

---

### 7. Assignment System ✅

#### Assignment Creation
- [ ] Instructor can create assignment
- [ ] Assignment isolated to organization
- [ ] Due date validation works
- [ ] File uploads work

#### Assignment Submission
- [ ] Student can submit assignment
- [ ] Submission saved correctly
- [ ] Late submissions marked
- [ ] Submission confirmation email sent

#### Grading
- [ ] Instructor can grade submission
- [ ] Grade saved correctly
- [ ] Grade notification sent
- [ ] Student can view grade

---

### 8. Exam System ✅

#### Exam Creation
- [ ] Can create exam
- [ ] Questions add successfully
- [ ] Time limit enforced
- [ ] Organization isolation works

#### Exam Taking
- [ ] Student can start exam
- [ ] Timer works correctly
- [ ] Can submit answers
- [ ] Auto-submit on timer end

#### Exam Results
- [ ] Auto-grading works
- [ ] Results saved correctly
- [ ] Results notification sent
- [ ] Can view results

---

### 9. File Management ✅

#### File Upload
- [ ] Can upload files
- [ ] File size limit enforced
- [ ] File type validation works
- [ ] Multiple files upload correctly

#### File Download
- [ ] Can download files
- [ ] Permission checks work
- [ ] Access control enforced

---

### 10. Performance ✅

#### Load Testing
- [ ] 10+ concurrent users works
- [ ] 50+ users in one course works
- [ ] Large file uploads work
- [ ] WebSocket handles 100+ connections

#### Database Performance
- [ ] Queries are fast (< 100ms)
- [ ] Indexes working correctly
- [ ] No slow queries in logs

---

### 11. Security ✅

#### Authentication Security
- [ ] Tokens expire correctly
- [ ] Secure password storage
- [ ] Rate limiting works
- [ ] CSRF protection enabled

#### Authorization Security
- [ ] Role-based access works
- [ ] Organization isolation works
- [ ] Cannot access others' data
- [ ] File access restricted

#### Input Validation
- [ ] XSS attempts blocked
- [ ] SQL injection attempts blocked
- [ ] File type validation works
- [ ] Length limits enforced

---

### 12. Browser Compatibility ✅

#### Desktop Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

#### Mobile Browsers
- [ ] Chrome Android
- [ ] Safari iOS
- [ ] Responsive design works
- [ ] Touch interactions work

---

## 🐛 Common Issues & Solutions

### Issue: WebSocket Not Connecting

**Symptoms:** No connection status, no notifications

**Solutions:**
1. Check `VITE_WS_URL` in frontend `.env`
2. Check backend WebSocket is running
3. Check token is valid
4. Check browser console for errors

### Issue: Email Not Sending

**Symptoms:** No emails received

**Solutions:**
1. Check SMTP credentials
2. Check spam folder
3. Verify email service is configured
4. Check backend logs for errors

### Issue: Payment Failing

**Symptoms:** Stripe checkout fails

**Solutions:**
1. Verify Stripe keys are correct
2. Check organization exists
3. Verify webhook is configured
4. Check Stripe Dashboard for errors

### Issue: Organization Isolation Not Working

**Symptoms:** Can see other orgs' data

**Solutions:**
1. Verify `organization` field on resources
2. Check middleware is applied
3. Verify queries filter by organization
4. Test with multiple organizations

---

## 📊 Testing Results

### Checklist Summary

**Total Tests:** 80+
**Completed:** ___
**Failed:** ___
**Skipped:** ___

### Critical Tests (Must Pass)

- [ ] Authentication & Login
- [ ] Multi-tenant isolation
- [ ] WebSocket connection
- [ ] Payment processing
- [ ] Email sending
- [ ] Data security

### High Priority Tests

- [ ] Course management
- [ ] Assignment workflow
- [ ] Exam system
- [ ] File uploads
- [ ] Notifications

---

## 🚀 Ready for Production?

Before launching, verify:

- [ ] All critical tests pass
- [ ] No data leaks between organizations
- [ ] Payments process correctly
- [ ] Emails send reliably
- [ ] WebSocket works consistently
- [ ] Performance is acceptable
- [ ] Security is validated
- [ ] Backup system configured
- [ ] Monitoring set up
- [ ] Support system ready

---

## Next Steps

After testing:

1. **Fix Any Issues Found**
2. **Set Up Production Environment**
3. **Deploy to Production**
4. **Monitor Closely**
5. **Gather User Feedback**

---

**Ready to test? Follow the checklist above! 🎯**

For help with any test, refer to the specific guide:
- WebSocket: `REALTIME_NOTIFICATIONS_GUIDE.md`
- Stripe: `STRIPE_SETUP_GUIDE.md`
- Email: `EMAIL_SETUP_GUIDE.md`
- Multi-tenant: `backend/src/middleware/MULTI_TENANT_GUIDE.md`

