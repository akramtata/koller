# 🚀 Deployment Guide - TaTa University LMS

This guide will walk you through deploying the TaTa University LMS to various environments, from development to production.

## 📋 Prerequisites

- Node.js 18+ installed
- MongoDB 6+ (local or cloud)
- Git installed
- Domain name (for production)
- SSL certificate (for production)

## 🏗 Development Environment

### Local Development Setup

1. **Clone and Setup**
```bash
git clone https://github.com/akramtata/koller.git
cd koller
```

2. **Backend Setup**
```bash
cd backend
npm install
cp config.env.example config.env
# Edit config.env with your local settings
```

3. **Frontend Setup**
```bash
cd ../frontend
npm install
cp .env.example .env
# Edit .env with your local settings
```

4. **Database Setup**
```bash
cd ../backend
npm run seed
```

5. **Start Development Servers**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Environment Variables (Development)

**Backend (`backend/config.env`)**
```bash
# MongoDB Configuration
DATABASE=mongodb://localhost:27017/tata_lms
DATABASE_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=90d

# Server Configuration
PORT=5000
NODE_ENV=development

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/
```

**Frontend (`frontend/.env`)**
```bash
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=TaTa University LMS
VITE_APP_VERSION=1.0.0
```

## 🌐 Production Deployment

### Option 1: Traditional Server Deployment

#### 1. Server Preparation
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Install Nginx
sudo apt install nginx -y

# Install PM2 for process management
sudo npm install -g pm2
```

#### 2. Application Deployment
```bash
# Clone repository
git clone https://github.com/akramtata/koller.git
cd koller

# Backend deployment
cd backend
npm install --production
cp config.env.example config.env
# Edit config.env with production values

# Frontend build
cd ../frontend
npm install
npm run build

# Copy build to Nginx directory
sudo cp -r dist/* /var/www/html/
```

#### 3. Environment Variables (Production)

**Backend (`backend/config.env`)**
```bash
# MongoDB Configuration
DATABASE=mongodb://localhost:27017/tata_lms_prod
DATABASE_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-production-jwt-key
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
NODE_ENV=production

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-production-email-password

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=/var/www/uploads/

# Security
CORS_ORIGIN=https://yourdomain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Frontend (build-time environment)**
```bash
VITE_API_URL=https://yourdomain.com/api
VITE_APP_NAME=TaTa University LMS
VITE_APP_VERSION=1.0.0
```

#### 4. Nginx Configuration
```nginx
# /etc/nginx/sites-available/tata-lms
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend
    location / {
        root /var/www/html;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # File uploads
    location /uploads {
        alias /var/www/uploads;
        expires 1y;
        add_header Cache-Control "public";
    }
}
```

#### 5. SSL Certificate (Let's Encrypt)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

#### 6. PM2 Process Management
```bash
# Create ecosystem file
cd backend
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'tata-lms-backend',
    script: 'src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
};
EOF

# Start application
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### Option 2: Docker Deployment

#### 1. Docker Compose Setup
```yaml
# docker-compose.yml
version: '3.8'

services:
  mongodb:
    image: mongo:6.0
    container_name: tata-lms-mongodb
    restart: unless-stopped
    environment:
      MONGO_INITDB_ROOT_USERNAME: admin
      MONGO_INITDB_ROOT_PASSWORD: your-mongodb-password
    volumes:
      - mongodb_data:/data/db
      - ./mongo-init:/docker-entrypoint-initdb.d
    ports:
      - "27017:27017"
    networks:
      - tata-lms-network

  backend:
    build: ./backend
    container_name: tata-lms-backend
    restart: unless-stopped
    environment:
      NODE_ENV: production
      PORT: 5000
      DATABASE: mongodb://admin:your-mongodb-password@mongodb:27017/tata_lms?authSource=admin
      JWT_SECRET: your-super-secret-production-jwt-key
      JWT_EXPIRES_IN: 7d
    ports:
      - "5000:5000"
    volumes:
      - ./uploads:/app/uploads
      - ./logs:/app/logs
    depends_on:
      - mongodb
    networks:
      - tata-lms-network

  frontend:
    build: ./frontend
    container_name: tata-lms-frontend
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
    networks:
      - tata-lms-network

  nginx:
    image: nginx:alpine
    container_name: tata-lms-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
      - ./uploads:/var/www/uploads
    depends_on:
      - backend
      - frontend
    networks:
      - tata-lms-network

volumes:
  mongodb_data:

networks:
  tata-lms-network:
    driver: bridge
```

#### 2. Dockerfile for Backend
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

#### 3. Dockerfile for Frontend
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80 443
```

#### 4. Deploy with Docker
```bash
# Build and start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 3: Cloud Deployment

#### AWS Deployment
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure AWS
aws configure

# Deploy to EC2
aws ec2 run-instances \
  --image-id ami-0c02fb55956c7d316 \
  --count 1 \
  --instance-type t3.medium \
  --key-name your-key-pair \
  --security-group-ids sg-xxxxxxxxx
```

#### Google Cloud Deployment
```bash
# Install Google Cloud SDK
curl https://sdk.cloud.google.com | bash
exec -l $SHELL

# Initialize project
gcloud init

# Deploy to App Engine
gcloud app deploy
```

#### Heroku Deployment
```bash
# Install Heroku CLI
curl https://cli-assets.heroku.com/install.sh | sh

# Login to Heroku
heroku login

# Create app
heroku create your-tata-lms-app

# Add MongoDB addon
heroku addons:create mongolab:sandbox

# Deploy
git push heroku main
```

## 🔒 Security Configuration

### 1. Firewall Setup
```bash
# UFW Firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 5000
```

### 2. MongoDB Security
```bash
# Create admin user
use admin
db.createUser({
  user: "admin",
  pwd: "your-secure-password",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
})

# Enable authentication
sudo nano /etc/mongod.conf
# Add: security: authorization: enabled
sudo systemctl restart mongod
```

### 3. Environment Security
```bash
# Generate secure JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Set file permissions
sudo chown -R www-data:www-data /var/www/uploads
sudo chmod -R 755 /var/www/uploads
```

## 📊 Monitoring & Logging

### 1. PM2 Monitoring
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs

# Status
pm2 status
```

### 2. Nginx Logs
```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

### 3. Application Logs
```bash
# Backend logs
tail -f backend/logs/app.log

# PM2 logs
pm2 logs tata-lms-backend
```

## 🔄 CI/CD Pipeline

### GitHub Actions
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        cd backend && npm ci
        cd ../frontend && npm ci
    
    - name: Build frontend
      run: cd frontend && npm run build
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.4
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.KEY }}
        script: |
          cd /var/www/koller
          git pull origin main
          cd backend && npm ci --production
          cd ../frontend && npm ci && npm run build
          pm2 restart tata-lms-backend
```

## 🚨 Troubleshooting

### Common Issues

1. **Port already in use**
```bash
# Find process using port
sudo lsof -i :5000
# Kill process
sudo kill -9 PID
```

2. **MongoDB connection failed**
```bash
# Check MongoDB status
sudo systemctl status mongod
# Restart MongoDB
sudo systemctl restart mongod
```

3. **Permission denied**
```bash
# Fix file permissions
sudo chown -R $USER:$USER /var/www/koller
sudo chmod -R 755 /var/www/koller
```

4. **SSL certificate issues**
```bash
# Check certificate status
sudo certbot certificates
# Renew certificate
sudo certbot renew
```

## 📈 Performance Optimization

### 1. Database Optimization
```bash
# Create indexes
db.users.createIndex({ "email": 1 })
db.courses.createIndex({ "status": 1, "isPublic": 1 })
db.assignments.createIndex({ "course": 1, "dueDate": 1 })
```

### 2. Nginx Optimization
```nginx
# Enable gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
```

### 3. PM2 Optimization
```bash
# Cluster mode for multiple CPU cores
pm2 start ecosystem.config.js --instances max
```

## 🔄 Backup & Recovery

### 1. Database Backup
```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/mongodb"
mkdir -p $BACKUP_DIR

mongodump --db tata_lms --out $BACKUP_DIR/backup_$DATE
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz $BACKUP_DIR/backup_$DATE
rm -rf $BACKUP_DIR/backup_$DATE

# Keep only last 7 days of backups
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
EOF

chmod +x backup.sh

# Add to crontab
echo "0 2 * * * /var/backups/backup.sh" | sudo crontab -
```

### 2. Application Backup
```bash
# Backup application files
sudo tar -czf /var/backups/app_$(date +%Y%m%d).tar.gz /var/www/koller
```

## 🎯 Next Steps

After successful deployment:

1. **Test all functionality** - Login, course creation, assignments
2. **Set up monitoring** - Uptime monitoring, error tracking
3. **Configure backups** - Database and file backups
4. **Set up SSL** - Secure HTTPS connections
5. **Performance testing** - Load testing and optimization
6. **Documentation** - User guides and admin documentation

## 📞 Support

For deployment issues:
- Check logs: `pm2 logs` and `sudo journalctl -u nginx`
- Review configuration files
- Test individual components
- Contact support: support@tatauniversity.edu

---

**Happy Deploying! 🚀**

Your TaTa University LMS is now ready to transform education delivery!
