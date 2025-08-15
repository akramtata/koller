# LMS API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `POST /auth/logout` - Logout user
- `POST /auth/forgot-password` - Request password reset
- `POST /auth/reset-password/:token` - Reset password

### Users
- `GET /users` - Get all users (Admin only)
- `GET /users/:id` - Get user by ID
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user (Admin only)

### Courses
- `GET /courses` - Get all courses
- `POST /courses` - Create course (Instructor/Admin)
- `GET /courses/:id` - Get course by ID
- `PATCH /courses/:id` - Update course (Instructor/Admin)
- `DELETE /courses/:id` - Delete course (Admin only)

### Departments
- `GET /departments` - Get all departments
- `POST /departments` - Create department (Admin)
- `GET /departments/:id` - Get department by ID
- `PATCH /departments/:id` - Update department (Admin)
- `DELETE /departments/:id` - Delete department (Admin)

### Assignments
- `GET /assignments` - Get all assignments
- `POST /assignments` - Create assignment (Instructor)
- `GET /assignments/:id` - Get assignment by ID
- `PATCH /assignments/:id` - Update assignment (Instructor)
- `DELETE /assignments/:id` - Delete assignment (Instructor/Admin)

### Exams
- `GET /exams` - Get all exams
- `POST /exams` - Create exam (Instructor)
- `GET /exams/:id` - Get exam by ID
- `PATCH /exams/:id` - Update exam (Instructor)
- `DELETE /exams/:id` - Delete exam (Instructor/Admin)

### Notices
- `GET /notices` - Get all notices
- `POST /notices` - Create notice (Instructor/Admin)
- `GET /notices/:id` - Get notice by ID
- `PATCH /notices/:id` - Update notice (Instructor/Admin)
- `DELETE /notices/:id` - Delete notice (Instructor/Admin)

### Analytics
- `GET /analytics/system` - Get system statistics (Admin)
- `GET /analytics/departments/:id` - Get department statistics
- `GET /analytics/courses/:id` - Get course statistics
- `GET /analytics/students/:id` - Get student statistics

### Admin
- `GET /admin/users` - Get all users (Admin)
- `PATCH /admin/users/:id` - Update user (Admin)
- `POST /admin/departments` - Create department (Admin)
- `PATCH /admin/departments/:id` - Update department (Admin)
- `PATCH /admin/settings` - Update system settings (Admin)
- `POST /admin/bulk/enroll` - Bulk enroll students (Admin)
- `POST /admin/maintenance/cleanup` - System cleanup (Admin)
- `GET /admin/maintenance/health` - System health check (Admin)

## Response Format
All responses follow this format:
```json
{
  "status": "success",
  "data": {
    // Response data
  }
}
```

## Error Format
```json
{
  "status": "error",
  "message": "Error message"
}
```

## File Upload
- Maximum file size: 10MB
- Supported formats: images, documents, videos
- Upload endpoint: `POST /api/upload`
- File URL format: `http://localhost:5000/uploads/<filename>`

## Rate Limiting
- 100 requests per 15 minutes per IP
- Headers:
  - `X-RateLimit-Limit`: Maximum requests per window
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time until limit resets

## WebSocket Events
- `notification`: Real-time notifications
- `chat`: Real-time chat messages
- `exam`: Real-time exam updates 