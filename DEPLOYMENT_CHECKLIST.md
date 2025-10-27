# 🚀 TaTa LMS - Deployment Checklist

## Pre-Deployment Checklist

### Environment Setup ✅
- [x] Created `backend/config.env.example`
- [x] Created `frontend/env.example`
- [x] Updated README with MongoDB instructions
- [x] WebSocket configuration added to both frontend and backend

### Multi-Tenant Security ✅
- [x] Added `organization` field to User model
- [x] Created multi-tenant middleware (`organization.js`)
- [x] Updated auth middleware to include organization context
- [x] Created guide for using multi-tenant middleware

### WebSocket Integration ✅
- [x] Enhanced backend WebSocket with reconnection
- [x] Fixed frontend WebSocket imports
- [x] Added automatic subscription to channels
- [x] Improved error handling

---

## Ready for Testing ⚠️

### What You Need to Do Next:

#### 1. Configure Environment (5 minutes)
```bash
# Backend
cd backend
cp config.env.example config.env
# Edit config.env with your values

# Frontend  
cd ../frontend
cp env.example .env
# Edit .env with your values
```

**Required values in `backend/config.env`:**
- `DATABASE` - MongoDB connection string
- `JWT_SECRET` - Generate with: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
- `PORT` - Default: 5000
- `WS_URL` - Default: ws://localhost:5000
- `EMAIL_*` - For password resets (optional)
- `STRIPE_*` - For payments (optional)

**Required values in `frontend/.env`:**
- `VITE_API_URL` - http://localhost:5000/api
- `VITE_WS_URL` - ws://localhost:5000

#### 2. Start Development Environment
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

#### 3. Test WebSocket Connection
1. Open browser to http://localhost:5173
2. Open browser console
3. Login
4. Should see: `✅ WebSocket connected`
5. Check Network tab - WebSocket should show "101 Switching Protocols"

#### 4. Verify Multi-Tenant Isolation
Create test organizations and verify data isolation:
```javascript
// In MongoDB shell or via API
// Create two organizations
// Create users in each
// Verify users from org1 cannot see org2's data
```

---

## Next Implementation Steps

### High Priority (Required for Production)

#### 1. Stripe Payment Integration (2-3 hours)
- [ ] Create Stripe account at https://stripe.com
- [ ] Get API keys (test mode)
- [ ] Add keys to `backend/config.env`
- [ ] Test checkout flow
- [ ] Implement webhook handler
- [ ] Test subscription lifecycle

**Files to implement:**
- `backend/src/routes/payment.js` - Webhook route
- Test payment flow end-to-end

#### 2. Email Service Configuration (1 hour)
- [ ] Choose provider (Gmail/SendGrid)
- [ ] Configure SMTP in `backend/config.env`
- [ ] Test email sending
- [ ] Implement password reset emails
- [ ] Implement verification emails

**Currently configured:**
- Email service exists in `backend/src/utils/emailService.js`
- Needs SMTP credentials in environment

#### 3. Real-Time Notifications (3-4 hours)
- [ ] Create notification model
- [ ] Hook up WebSocket to features:
  - [ ] Assignment submissions
  - [ ] Exam results
  - [ ] Forum replies
  - [ ] Grade updates
- [ ] Create notification UI component
- [ ] Test real-time delivery

**WebSocket functions available:**
- `sendNotification(userId, notification)` ✅
- `notifyUsers(userIds, notification)` ✅
- `broadcastToRole(role, data)` ✅

#### 4. Test Database Seeders (30 minutes)
```bash
cd backend
npm run seed      # Basic data
# OR
npm run seed:saas # SaaS data

# Verify:
# - Organizations created
# - Users created with organizations
# - Courses created
```

---

## Deployment Steps (When Ready)

### 1. Choose Hosting Platform
Options:
- **DigitalOcean** - Recommended (simple, affordable)
- **AWS** - Most flexible
- **Heroku** - Easiest deployment
- **VPS** - Full control

### 2. Set Up Server
```bash
# Install dependencies
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Install Docker (optional)
sudo apt install docker.io
sudo systemctl start docker
sudo systemctl enable docker
```

### 3. Deploy with Docker
```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f

# Check status
docker-compose ps
```

### 4. Configure Domain & SSL
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com

# Test auto-renewal
sudo certbot renew --dry-run
```

### 5. Environment Variables (Production)
```bash
# Copy production template
cp backend/config.production.env backend/config.env

# Edit with production values
nano backend/config.env

# Important production variables:
# - DATABASE (MongoDB Atlas or local)
# - JWT_SECRET (strong, random)
# - STRIPE_SECRET_KEY (live keys)
# - EMAIL credentials
# - FRONTEND_URL (your domain)
```

---

## Testing Checklist

### Manual Testing
- [ ] User registration
- [ ] User login
- [ ] Password reset
- [ ] Course creation
- [ ] Course enrollment
- [ ] Assignment submission
- [ ] Forum posting
- [ ] Real-time notifications
- [ ] Payment processing
- [ ] Multi-tenant isolation

### Load Testing
- [ ] Multiple concurrent users
- [ ] Large file uploads
- [ ] WebSocket under load
- [ ] Database performance

### Security Testing
- [ ] Cross-organization data access (should fail)
- [ ] SQL injection attempts
- [ ] XSS attempts
- [ ] CSRF protection
- [ ] Rate limiting

---

## Monitoring Setup

### Recommended Tools
- **Sentry** - Error tracking
- **PM2** - Process management
- **Nginx** - Reverse proxy
- **MongoDB Atlas** - Database monitoring

### Setup PM2
```bash
npm install -g pm2

# Start with PM2
pm2 start backend/src/server.js --name "taata-lms-backend"
pm2 save
pm2 startup

# Monitor
pm2 monit
pm2 logs
```

---

## Security Checklist

- [ ] Strong JWT secret
- [ ] HTTPS enabled
- [ ] Firewall configured
- [ ] MongoDB authentication enabled
- [ ] File upload limits set
- [ ] Rate limiting enabled
- [ ] CORS configured
- [ ] SQL injection protection
- [ ] XSS protection
- [ ] CSRF tokens
- [ ] Environment variables secured
- [ ] Backups configured

---

## Backup Strategy

### Database Backups
```bash
# Create backup script
cat > /etc/cron.daily/backup-mongodb.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/mongodb"
mkdir -p $BACKUP_DIR

mongodump --out $BACKUP_DIR/backup_$DATE
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz $BACKUP_DIR/backup_$DATE
rm -rf $BACKUP_DIR/backup_$DATE

# Keep only last 7 days
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
EOF

chmod +x /etc/cron.daily/backup-mongodb.sh
```

### Application Backups
```bash
# Backup application files
tar -czf /var/backups/app_$(date +%Y%m%d).tar.gz /opt/tata-lms/
```

---

## Support Documentation

After deployment:
- [ ] Update API documentation
- [ ] Create user guides
- [ ] Create admin documentation
- [ ] Set up support email
- [ ] Configure monitoring alerts

---

## Quick Reference

### Development
```bash
# Backend
cd backend && npm run dev

# Frontend
cd frontend && npm run dev

# MongoDB (Docker)
docker-compose up -d mongodb
```

### Production
```bash
# Build frontend
cd frontend && npm run build

# Start backend
cd backend && npm start

# Or with Docker
docker-compose up -d
```

### Useful Commands
```bash
# Check logs
docker-compose logs -f backend

# Restart services
docker-compose restart

# Database shell
docker exec -it tata_lms_mongodb mongosh

# Backup database
docker exec tata_lms_mongodb mongodump --out /backup
```

---

## Current Status

✅ **Completed:**
- Environment configuration
- WebSocket integration
- Multi-tenant middleware
- Documentation

⏳ **Remaining:**
- Stripe integration
- Email service
- Real-time notifications
- Testing
- Deployment

**Estimated time to production: 8-12 hours of focused work**

---

**You're making great progress! The foundation is solid. 🎉**

