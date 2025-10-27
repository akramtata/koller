# TaTa LMS Backend

This is the backend system for the TaTa University Learning Management System (LMS). It provides a robust API for managing courses, assignments, resources, and user interactions.

## Technology Stack

- Node.js with Express
- MongoDB Database
- Mongoose ODM
- JWT Authentication
- WebSocket for real-time features
- Stripe for payments

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (v6.0 or higher)
- npm or yarn package manager

## Setup Instructions

1. Clone the repository:
```bash
git clone https://github.com/akramtata/koller.git
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration:
```bash
# Copy the example environment file
cp config.env.example config.env

# Edit config.env with your settings
nano config.env
```

4. Configure environment variables in `config.env`:
```bash
# MongoDB Configuration
DATABASE=mongodb://localhost:27017/tata_university_lms

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=90d

# Server Configuration
PORT=5000
NODE_ENV=development

# Email Configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-email-password

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=uploads/
```

5. Start MongoDB:
```bash
# Local MongoDB
mongod

# Or use Docker
docker-compose up -d mongodb
```

6. Run database seeder (optional):
```bash
# Seed basic data
npm run seed

# Seed SaaS data
npm run seed:saas
```

7. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:5000`

## API Documentation

When running, visit:
- Health check: http://localhost:5000/health
- API endpoints: http://localhost:5000/api

## Default Login Credentials

After seeding the database, you can use:
- Admin: `admin@tatauniversity.edu` / `Admin@123`
- Instructor: `john.smith@tatauniversity.edu` / `Instructor@123`
- Student: `michael.brown@tatauniversity.edu` / `Student@123`

## API Documentation

The API documentation is available at `/api-docs` when the server is running. It provides detailed information about all available endpoints, request/response formats, and authentication requirements.

## Available Scripts

- `npm start`: Start the production server
- `npm run dev`: Start the development server with hot reloading
- `npm test`: Run tests
- `npm run migrate`: Run database migrations
- `npm run seed`: Seed the database with initial data

## Project Structure

```
src/
├── config/         # Configuration files
├── controllers/    # Route controllers
├── middleware/     # Custom middleware
├── models/         # Database models
├── routes/         # API routes
├── utils/          # Utility functions
└── server.js       # Application entry point
```

## Security Features

- JWT-based authentication
- Role-based access control
- Password hashing with bcrypt
- Rate limiting
- Input validation and sanitization
- CORS protection
- Helmet security headers

## Error Handling

The API uses a centralized error handling mechanism that provides consistent error responses across all endpoints. Errors are logged using Winston logger for better debugging and monitoring.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 