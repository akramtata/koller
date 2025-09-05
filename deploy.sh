#!/bin/bash

# TaTa LMS Deployment Script
# This script deploys the application to production

set -e

echo "🚀 Starting TaTa  LMS Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Check if required environment files exist
if [ ! -f "backend/config.production.env" ]; then
    print_error "Production environment file not found. Please create backend/config.production.env"
    exit 1
fi

print_status "Environment files found ✓"

# Create necessary directories
print_status "Creating necessary directories..."
mkdir -p nginx/ssl
mkdir -p backend/uploads
mkdir -p logs

# Set proper permissions
chmod 755 nginx/ssl
chmod 755 backend/uploads
chmod 755 logs

print_status "Directories created ✓"

# Build and start services
print_status "Building Docker images..."
docker-compose build --no-cache

print_status "Starting services..."
docker-compose up -d

# Wait for services to be ready
print_status "Waiting for services to be ready..."
sleep 30

# Check if services are running
print_status "Checking service status..."
if docker-compose ps | grep -q "Up"; then
    print_status "Services are running ✓"
else
    print_error "Some services failed to start. Check logs with: docker-compose logs"
    exit 1
fi

# Run database migrations
print_status "Running database migrations..."
docker-compose exec backend npm run migrate

# Seed initial data
print_status "Seeding initial data..."
docker-compose exec backend npm run seed:saas

print_status "Deployment completed successfully! 🎉"

echo ""
echo "📋 Deployment Summary:"
echo "====================="
echo "✅ Backend API: http://localhost:5000"
echo "✅ Frontend: http://localhost:80"
echo "✅ Database: MongoDB on port 27017"
echo "✅ Redis Cache: Port 6379"
echo ""
echo "🔧 Management Commands:"
echo "======================"
echo "View logs: docker-compose logs -f"
echo "Stop services: docker-compose down"
echo "Restart services: docker-compose restart"
echo "Update services: docker-compose pull && docker-compose up -d"
echo ""
echo "📚 Next Steps:"
echo "============="
echo "1. Configure your domain name in nginx/nginx.conf"
echo "2. Add SSL certificates to nginx/ssl/"
echo "3. Update environment variables in backend/config.production.env"
echo "4. Set up monitoring and backups"
echo "5. Configure email settings for notifications"
echo ""
print_status "Happy teaching! 🎓"
