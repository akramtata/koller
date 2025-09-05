# 📚 TaTa University LMS - Complete Documentation

## 🎯 Overview

TaTa University LMS is a comprehensive, modern Learning Management System designed as a SaaS platform for educational institutions. It provides all the tools needed to create, manage, and deliver exceptional learning experiences.

## 🏗️ System Architecture

### Technology Stack
- **Backend**: Node.js, Express.js, MongoDB, Redis
- **Frontend**: React, TypeScript, Vite, Tailwind CSS
- **Database**: MongoDB with Mongoose ODM
- **Cache**: Redis for session management
- **Payment**: Stripe integration
- **Deployment**: Docker, Docker Compose, Nginx
- **Monitoring**: Built-in health checks and logging

### Key Features
- ✅ Multi-role user system (Students, Instructors, Admins, Department Heads, Moderators)
- ✅ Course management and delivery
- ✅ Assignment and exam system
- ✅ Discussion forums and real-time messaging
- ✅ File management and resource sharing
- ✅ Subscription and payment management
- ✅ Analytics and reporting
- ✅ Mobile responsive design
- ✅ Multi-language support ready
- ✅ API-first architecture

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6.0+
- Redis 7.0+
- Git

### Installation

1. **Clone Repository**
```bash
git clone https://github.com/your-org/tata-university-lms.git
cd tata-university-lms
```

2. **Install Dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. **Environment Setup**
```bash
# Copy environment file
cp backend/config.env.example backend/config.env

# Edit with your values
nano backend/config.env
```

4. **Database Setup**
```bash
# Start MongoDB and Redis
sudo systemctl start mongod
sudo systemctl start redis

# Run migrations
cd backend
npm run migrate

# Seed initial data
npm run seed:saas
```

5. **Start Development Servers**
```bash
# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
cd frontend
npm run dev
```

6. **Access Application**
- Frontend: http://localhost:8080
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api/docs

## 📖 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "role": "student"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### Refresh Token
```http
POST /api/auth/refresh
Authorization: Bearer <refresh_token>
```

### Course Management

#### Create Course
```http
POST /api/courses
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Introduction to Programming",
  "description": "Learn the basics of programming",
  "category": "Computer Science",
  "level": "beginner",
  "price": 99.99
}
```

#### Get Courses
```http
GET /api/courses?page=1&limit=10&category=Computer Science
Authorization: Bearer <access_token>
```

#### Enroll in Course
```http
POST /api/courses/:courseId/enroll
Authorization: Bearer <access_token>
```

### Assignment Management

#### Create Assignment
```http
POST /api/assignments
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Programming Assignment 1",
  "description": "Create a simple calculator",
  "course": "course_id",
  "dueDate": "2024-02-15T23:59:59Z",
  "maxPoints": 100
}
```

#### Submit Assignment
```http
POST /api/assignments/:assignmentId/submit
Authorization: Bearer <access_token>
Content-Type: multipart/form-data

{
  "submission": "file_upload",
  "comments": "Optional comments"
}
```

### Subscription Management

#### Get Subscription Plans
```http
GET /api/subscriptions/plans
```

#### Create Checkout Session
```http
POST /api/payments/create-checkout-session
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "planId": "plan_id",
  "userId": "user_id"
}
```

#### Get Subscription Status
```http
GET /api/payments/subscription-status
Authorization: Bearer <access_token>
```

### Support System

#### Create Support Ticket
```http
POST /api/support/tickets
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "subject": "Login Issue",
  "description": "I cannot log into my account",
  "priority": "high",
  "category": "technical"
}
```

#### Get User Tickets
```http
GET /api/support/tickets?status=open&page=1&limit=10
Authorization: Bearer <access_token>
```

## 🎨 Frontend Components

### Core Components

#### App.tsx
Main application component with routing and authentication.

#### Dashboard Components
- `StudentDashboard.tsx` - Student-specific dashboard
- `InstructorDashboard.tsx` - Instructor dashboard
- `AdminDashboard.tsx` - Admin panel

#### Course Components
- `CourseList.tsx` - Display available courses
- `CourseCard.tsx` - Individual course display
- `CourseDetail.tsx` - Course details and enrollment
- `CoursePlayer.tsx` - Course content player

#### Assignment Components
- `AssignmentList.tsx` - List of assignments
- `AssignmentCard.tsx` - Individual assignment display
- `AssignmentSubmission.tsx` - Submit assignments
- `AssignmentGrading.tsx` - Grade assignments (instructors)

#### User Management
- `UserProfile.tsx` - User profile management
- `UserSettings.tsx` - Account settings
- `UserList.tsx` - User management (admin)

### Styling
- Uses Tailwind CSS for styling
- Responsive design for all screen sizes
- Dark/light theme support
- Custom component library

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['student', 'instructor', 'admin', 'department_head', 'moderator']),
  avatar: String,
  subscription: ObjectId (ref: 'Subscription'),
  subscriptionStatus: String,
  isActive: Boolean,
  lastLogin: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Course Model
```javascript
{
  title: String,
  description: String,
  instructor: ObjectId (ref: 'User'),
  category: String,
  level: String (enum: ['beginner', 'intermediate', 'advanced']),
  price: Number,
  thumbnail: String,
  content: [ObjectId] (ref: 'CourseContent'),
  students: [ObjectId] (ref: 'User'),
  isPublished: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Assignment Model
```javascript
{
  title: String,
  description: String,
  course: ObjectId (ref: 'Course'),
  instructor: ObjectId (ref: 'User'),
  dueDate: Date,
  maxPoints: Number,
  submissions: [ObjectId] (ref: 'AssignmentSubmission'),
  createdAt: Date,
  updatedAt: Date
}
```

### Subscription Model
```javascript
{
  user: ObjectId (ref: 'User'),
  plan: ObjectId (ref: 'SubscriptionPlan'),
  status: String (enum: ['active', 'past_due', 'canceled']),
  stripeSubscriptionId: String,
  currentPeriodStart: Date,
  currentPeriodEnd: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
# Database
DATABASE=mongodb://localhost:27017/tata_university_lms
DATABASE_PASSWORD=

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=90d

# Server
PORT=5000
NODE_ENV=development

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
FRONTEND_URL=http://localhost:8080

# Redis
REDIS_URL=redis://localhost:6379
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=TaTa University LMS
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
```

## 🚀 Deployment

### Docker Deployment

1. **Build and Start Services**
```bash
docker-compose up -d
```

2. **Run Migrations**
```bash
docker-compose exec backend npm run migrate
```

3. **Seed Data**
```bash
docker-compose exec backend npm run seed:saas
```

### Production Deployment

1. **Configure Production Environment**
```bash
cp backend/config.production.env.example backend/config.production.env
# Edit production environment variables
```

2. **Deploy with Script**
```bash
chmod +x deploy.sh
./deploy.sh
```

3. **Verify Deployment**
```bash
curl http://localhost:5000/api/health
curl http://localhost:80
```

## 🔒 Security

### Authentication
- JWT-based authentication
- Refresh token rotation
- Password hashing with bcrypt
- Rate limiting on auth endpoints

### Authorization
- Role-based access control (RBAC)
- Middleware for route protection
- Resource-level permissions

### Data Protection
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection

### API Security
- Rate limiting
- Request size limits
- CORS configuration
- Security headers

## 📊 Monitoring & Analytics

### Health Checks
- Application health endpoint
- Database connectivity check
- Redis connectivity check
- External service status

### Logging
- Structured logging with Winston
- Error tracking and reporting
- Performance monitoring
- User activity logging

### Analytics
- User engagement metrics
- Course completion rates
- Assignment submission analytics
- Revenue and subscription metrics

## 🧪 Testing

### Backend Testing
```bash
# Run all tests
npm test

# Run specific test suite
npm run test:auth
npm run test:courses
npm run test:assignments
```

### Frontend Testing
```bash
# Run component tests
npm run test

# Run e2e tests
npm run test:e2e
```

### API Testing
```bash
# Test API endpoints
npm run test:api
```

## 🔄 Maintenance

### Database Maintenance
- Regular backups
- Index optimization
- Data cleanup
- Performance monitoring

### Application Updates
- Zero-downtime deployments
- Database migrations
- Feature flag management
- Rollback procedures

### Monitoring
- Application performance monitoring
- Error tracking and alerting
- Resource usage monitoring
- User experience monitoring

## 📞 Support

### Getting Help
- **Documentation**: This comprehensive guide
- **API Docs**: Interactive API documentation
- **GitHub Issues**: Bug reports and feature requests
- **Email Support**: support@tata-university-lms.com

### Community
- **Discord Server**: Real-time community support
- **GitHub Discussions**: Feature discussions
- **Stack Overflow**: Technical questions

## 📈 Roadmap

### Version 1.1 (Q2 2024)
- Advanced analytics dashboard
- Mobile app (React Native)
- Video conferencing integration
- Advanced assessment tools

### Version 1.2 (Q3 2024)
- AI-powered content recommendations
- Advanced reporting and insights
- Third-party integrations
- White-label solutions

### Version 2.0 (Q4 2024)
- Microservices architecture
- Advanced AI features
- Global CDN
- Enterprise features

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Standards
- ESLint for JavaScript/TypeScript
- Prettier for code formatting
- Conventional commits
- Comprehensive testing

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- MongoDB team for the database
- Stripe team for payment processing
- All contributors and users

---

**🎓 Happy Learning with TaTa University LMS!**

For more information, visit our [website](https://tata-university-lms.com) or [contact us](mailto:info@tata-university-lms.com).
