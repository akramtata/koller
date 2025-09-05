# 🚀 TaTa University LMS - Production Deployment Guide

## Overview
This guide will help you deploy TaTa University LMS to production with all the necessary configurations for a scalable, secure, and reliable SaaS platform.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx Proxy   │────│   Frontend      │────│   Backend API   │
│   (SSL/TLS)     │    │   (React)       │    │   (Node.js)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                       │
                       ┌─────────────────┐    ┌─────────────────┐
                       │   Redis Cache   │────│   MongoDB       │
                       │   (Sessions)    │    │   (Database)    │
                       └─────────────────┘    └─────────────────┘
```

## 📋 Prerequisites

### System Requirements
- **OS**: Ubuntu 20.04+ / CentOS 8+ / RHEL 8+
- **RAM**: Minimum 4GB, Recommended 8GB+
- **Storage**: Minimum 50GB SSD
- **CPU**: 2+ cores
- **Network**: Stable internet connection

### Software Requirements
- Docker 20.10+
- Docker Compose 2.0+
- Git
- SSL Certificate (Let's Encrypt recommended)

## 🚀 Quick Deployment

### 1. Clone Repository
```bash
git clone https://github.com/your-org/tata-university-lms.git
cd tata-university-lms
```

### 2. Configure Environment
```bash
# Copy production environment file
cp backend/config.production.env.example backend/config.production.env

# Edit with your production values
nano backend/config.production.env
```

### 3. Deploy
```bash
# Make deployment script executable
chmod +x deploy.sh

# Run deployment
./deploy.sh
```

## ⚙️ Configuration

### Environment Variables

#### Backend Configuration (`backend/config.production.env`)
```env
# Database
DATABASE=mongodb://mongodb:27017/tata_university_lms_prod
DATABASE_PASSWORD=your_secure_password

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key
JWT_EXPIRES_IN=90d

# Server
PORT=5000
NODE_ENV=production

# Stripe (Production)
STRIPE_SECRET_KEY=sk_live_your_live_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
FRONTEND_URL=https://your-domain.com

# Email
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_USER=noreply@your-domain.com
EMAIL_PASS=your_email_password

# SSL
SSL_CERT_PATH=/etc/nginx/ssl/cert.pem
SSL_KEY_PATH=/etc/nginx/ssl/private.key

# Redis
REDIS_URL=redis://redis:6379

# Monitoring
SENTRY_DSN=your_sentry_dsn
```

### SSL Certificate Setup

#### Using Let's Encrypt (Recommended)
```bash
# Install Certbot
sudo apt update
sudo apt install certbot

# Generate certificate
sudo certbot certonly --standalone -d your-domain.com -d www.your-domain.com

# Copy certificates
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem nginx/ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem nginx/ssl/private.key
sudo chown $USER:$USER nginx/ssl/*
```

### Domain Configuration

#### Update Nginx Configuration
```bash
# Edit nginx configuration
nano nginx/nginx.conf

# Replace 'your-domain.com' with your actual domain
sed -i 's/your-domain.com/your-actual-domain.com/g' nginx/nginx.conf
```

## 🔧 Management Commands

### Service Management
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# Restart services
docker-compose restart

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Database Management
```bash
# Access MongoDB shell
docker-compose exec mongodb mongo

# Backup database
docker-compose exec mongodb mongodump --out /backup

# Restore database
docker-compose exec mongodb mongorestore /backup
```

### Application Updates
```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Run migrations
docker-compose exec backend npm run migrate
```

## 📊 Monitoring & Maintenance

### Health Checks
```bash
# Check service status
docker-compose ps

# Check application health
curl http://localhost:5000/api/health

# Check database connection
docker-compose exec backend npm run db:check
```

### Log Management
```bash
# View application logs
docker-compose logs -f backend

# View nginx logs
docker-compose logs -f nginx

# Rotate logs (add to crontab)
0 0 * * * docker-compose exec nginx nginx -s reload
```

### Backup Strategy
```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/tata_lms_$DATE"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup database
docker-compose exec mongodb mongodump --out $BACKUP_DIR/db

# Backup uploads
cp -r backend/uploads $BACKUP_DIR/

# Backup configuration
cp -r nginx/ssl $BACKUP_DIR/
cp backend/config.production.env $BACKUP_DIR/

# Compress backup
tar -czf $BACKUP_DIR.tar.gz $BACKUP_DIR
rm -rf $BACKUP_DIR

echo "Backup completed: $BACKUP_DIR.tar.gz"
EOF

chmod +x backup.sh

# Schedule daily backups
echo "0 2 * * * /path/to/backup.sh" | crontab -
```

## 🔒 Security Best Practices

### 1. Firewall Configuration
```bash
# Allow only necessary ports
sudo ufw allow 22    # SSH
sudo ufw allow 80    # HTTP
sudo ufw allow 443   # HTTPS
sudo ufw enable
```

### 2. SSL/TLS Configuration
- Use TLS 1.2+ only
- Enable HSTS headers
- Regular certificate renewal

### 3. Database Security
- Use strong passwords
- Enable authentication
- Regular backups
- Network isolation

### 4. Application Security
- Regular updates
- Environment variable protection
- Input validation
- Rate limiting

## 📈 Performance Optimization

### 1. Nginx Optimization
```nginx
# Add to nginx.conf
worker_processes auto;
worker_connections 1024;

# Enable gzip
gzip on;
gzip_types text/plain text/css application/json application/javascript;

# Enable caching
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 2. Database Optimization
```javascript
// Add indexes for better performance
db.users.createIndex({ email: 1 });
db.courses.createIndex({ instructor: 1 });
db.subscriptions.createIndex({ user: 1 });
```

### 3. Redis Configuration
```bash
# Optimize Redis memory usage
echo "maxmemory 256mb" >> redis.conf
echo "maxmemory-policy allkeys-lru" >> redis.conf
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Services Won't Start
```bash
# Check logs
docker-compose logs

# Check disk space
df -h

# Check memory
free -h
```

#### 2. Database Connection Issues
```bash
# Check MongoDB status
docker-compose exec mongodb mongo --eval "db.adminCommand('ping')"

# Check network connectivity
docker-compose exec backend ping mongodb
```

#### 3. SSL Certificate Issues
```bash
# Check certificate validity
openssl x509 -in nginx/ssl/cert.pem -text -noout

# Test SSL configuration
openssl s_client -connect your-domain.com:443
```

### Performance Issues
```bash
# Check resource usage
docker stats

# Check slow queries
docker-compose exec mongodb mongo --eval "db.setProfilingLevel(2)"
```

## 📞 Support

### Getting Help
- **Documentation**: Check this README and inline code comments
- **Issues**: Create GitHub issues for bugs and feature requests
- **Email**: support@tata-university-lms.com

### Emergency Contacts
- **System Admin**: admin@your-domain.com
- **Technical Lead**: tech@your-domain.com
- **24/7 Support**: +1-XXX-XXX-XXXX

## 📝 Changelog

### Version 1.0.0 (2024-01-15)
- Initial production release
- Complete SaaS functionality
- Stripe payment integration
- Multi-role user system
- Mobile responsive design

---

**🎓 Happy Teaching with TaTa University LMS!**

For more information, visit our [documentation](https://docs.tata-university-lms.com) or [contact support](mailto:support@tata-university-lms.com).
