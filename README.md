# 🎓 TaTa University Learning Management System (LMS)

A comprehensive, modern Learning Management System built with React, Node.js, and MongoDB. Designed for educational institutions, corporate training, and online course creators.

## ✨ Features

### 🚀 Core Functionality
- **User Management**: Multi-role system (Students, Instructors, Admins, Department Heads, Moderators)
- **Course Management**: Create, manage, and deliver courses with rich content
- **Assignment System**: Comprehensive assignment creation, submission, and grading
- **Exam Management**: Online exams with various question types and auto-grading
- **Progress Tracking**: Real-time student progress monitoring and analytics
- **Discussion Forums**: Interactive learning communities and peer collaboration
- **File Management**: Secure file uploads and resource sharing
- **Attendance Tracking**: Automated attendance monitoring and reporting

### 🎯 Advanced Features
- **Real-time Notifications**: Instant updates via WebSocket
- **Mobile Responsive**: Optimized for all devices and screen sizes
- **Multi-language Support**: Internationalization ready
- **Dark/Light Theme**: User preference-based theming
- **Advanced Analytics**: Comprehensive reporting and insights
- **API Integration**: RESTful API with comprehensive documentation
- **Security**: JWT authentication, role-based access control, data encryption

### 💰 Monetization Features
- **Payment Integration**: Stripe/PayPal ready payment system
- **Subscription Plans**: Flexible pricing models
- **Course Marketplace**: Public course catalog with enrollment
- **Revenue Analytics**: Detailed financial reporting and insights

## 🛠 Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **shadcn/ui** components
- **React Router** for navigation
- **React Query** for state management
- **React Hook Form** with Zod validation

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **JWT** authentication
- **WebSocket** for real-time features
- **Multer** for file uploads
- **Express Validator** for input validation
- **Winston** for logging

### Infrastructure
- **Docker** ready
- **RESTful API** design
- **Rate limiting** and security
- **Error handling** and monitoring
- **Database indexing** for performance

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/akramtata/koller.git
cd koller
```

2. **Install dependencies**
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. **Environment Setup**
```bash
# Backend
cd backend
cp config.env.example config.env
# Edit config.env with your configuration

# Frontend
cd ../frontend
cp .env.example .env
# Edit .env with your configuration
```

4. **Database Setup**
```bash
cd backend
npm run seed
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

## 📁 Project Structure

```
koller/
├── backend/                 # Backend API server
│   ├── src/
│   │   ├── config/         # Database and app configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions
│   │   └── server.js       # Server entry point
│   ├── package.json
│   └── config.env
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── contexts/       # React contexts
│   │   ├── lib/            # Utility libraries
│   │   └── App.tsx         # Main app component
│   ├── package.json
│   └── tailwind.config.ts
└── README.md
```

## 🔐 Default Login Credentials

After running the seeder, you can use these accounts:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@tatauniversity.edu | Admin@123 |
| **Instructor** | john.smith@tatauniversity.edu | Instructor@123 |
| **Student** | michael.brown@tatauniversity.edu | Student@123 |

## 📚 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-profile` - Update user profile

### Course Endpoints
- `GET /api/courses` - Get all courses
- `POST /api/courses` - Create new course
- `GET /api/courses/:id` - Get course details
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course

### Assignment Endpoints
- `GET /api/assignments` - Get all assignments
- `POST /api/assignments` - Create assignment
- `GET /api/assignments/:id` - Get assignment details
- `PUT /api/assignments/:id` - Update assignment

### User Management
- `GET /api/users` - Get all users (Admin only)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

## 🎯 Use Cases

### Educational Institutions
- **Universities & Colleges**: Manage degree programs, courses, and student enrollment
- **Schools**: K-12 education with parent portal integration
- **Training Centers**: Professional development and certification programs

### Corporate Training
- **Employee Onboarding**: Structured learning paths for new hires
- **Skill Development**: Continuous learning and upskilling programs
- **Compliance Training**: Regulatory and safety training management

### Online Course Creators
- **Individual Instructors**: Monetize expertise through online courses
- **Content Creators**: Build and sell educational content
- **Consultants**: Deliver professional training and workshops

## 💰 Pricing & Monetization

### Subscription Plans
- **Basic**: $99/month (up to 100 students)
- **Professional**: $299/month (up to 1,000 students)
- **Enterprise**: $999/month (unlimited + custom features)

### Revenue Streams
- Course enrollment fees
- Subscription-based access
- Premium content and features
- Corporate training packages
- Certification programs

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-based Access Control**: Granular permissions system
- **Input Validation**: Comprehensive data validation and sanitization
- **Rate Limiting**: Protection against abuse and DDoS
- **Data Encryption**: Secure storage and transmission
- **Audit Logging**: Complete activity tracking and monitoring

## 🚀 Deployment

### Production Deployment
```bash
# Build frontend
cd frontend
npm run build

# Start production server
cd ../backend
npm start
```

### Docker Deployment
```bash
# Build and run with Docker
docker-compose up -d
```

### Environment Variables
```bash
# Backend (.env)
PORT=5000
NODE_ENV=production
DATABASE=mongodb://your-mongo-uri
JWT_SECRET=your-super-secret-key
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# Frontend (.env)
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=TaTa LMS
```

## 🧪 Testing

```bash
# Run backend tests
cd backend
npm test

# Run frontend tests
cd frontend
npm test
```

## 📊 Performance & Scalability

- **Database Indexing**: Optimized queries for large datasets
- **Caching**: Redis integration for improved performance
- **CDN Ready**: Static asset optimization
- **Load Balancing**: Horizontal scaling support
- **Monitoring**: Performance metrics and health checks

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [API Docs](backend/API.md)
- **Issues**: [GitHub Issues](https://github.com/akramtata/koller/issues)
- **Email**: support@tatauniversity.edu

## 🌟 Roadmap

### Phase 1 (Current)
- ✅ Core LMS functionality
- ✅ User authentication and management
- ✅ Course creation and management
- ✅ Basic assignment system

### Phase 2 (Next)
- 🔄 Payment integration (Stripe/PayPal)
- 🔄 Advanced analytics and reporting
- 🔄 Mobile app (React Native)
- 🔄 AI-powered features

### Phase 3 (Future)
- 📋 Multi-tenancy support
- 📋 Advanced integrations (Google Classroom, Microsoft Teams)
- 📋 Virtual reality learning experiences
- 📋 Blockchain certification

---

## 🚧 Waxyaabaha Ka Maqan Ama U Baahan Horumarin

1. **Frontend**
   - Tijaabooyin (unit/e2e tests) oo React ah (ma jiro coverage muuqda)
   - Accessibility (a11y) features (screen reader, keyboard navigation, iwm)
   - Internationalization (i18n) config iyo isticmaal buuxa
   - Error Boundaries in la isticmaalo dhammaan pages/components
   - Progressive Web App (PWA) config (manifest, service worker)
   - Hubinta mobile responsiveness dhammaan components
   - Kaydinta user preferences (dark/light theme, iwm)

2. **Backend**
   - API documentation (Swagger/OpenAPI) in uu si buuxda u shaqeeyo
   - Tijaabooyin backend ah (unit/integration tests)
   - Monitoring & error reporting (Sentry, Prometheus, iwm)
   - Scripts ama docs cad oo ku saabsan database backup/restore
   - Multi-tenancy isolation in la xaqiijiyo

3. **DevOps & Deployment**
   - CI/CD config (GitHub Actions, iwm)
   - `.env.example` in la hayo oo la cusbooneysiiyo
   - SSL certificates tijaabo iyo config
   - Docker Compose services in la isku tijaabiyo

4. **Documentation**
   - Changelog/Release Notes rasmi ah

5. **Features Checklist**
   - Real-time notifications
   - File sharing/permissions
   - System performance metrics
   - Accessibility features
   - Support tickets
   - Analytics dashboard
   - Mobile app
   - AI-powered features
   - Multi-tenancy
   - Advanced integrations
   - VR/Blockchain
   - PWA
   - Automated backups
   - Full test coverage
   - i18n

> Fadlan mid mid u xiro qodobadan si mashruucaaga u noqdo mid dhamaystiran oo casri ah.

## 🎉 Why Choose TaTa LMS?

- **Modern Tech Stack**: Built with the latest technologies for performance and scalability
- **Comprehensive Features**: Everything you need for modern education delivery
- **Professional Support**: Enterprise-grade support and documentation
- **Customizable**: Adapt to your specific needs and branding
- **Cost-Effective**: Affordable pricing with enterprise features
- **Future-Proof**: Continuously updated with new features and improvements

**Ready to transform your educational delivery?** 🚀

Get started today with TaTa LMS and join the future of online education!
