const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    // Check if token exists
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'You are not logged in. Please log in to get access.'
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if user still exists
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'The user belonging to this token no longer exists.'
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          status: 'error',
          message: 'Your account has been deactivated. Please contact administrator.'
        });
      }

      // Check if user changed password after token was issued
      if (user.passwordChangedAt) {
        const changedTimestamp = parseInt(user.passwordChangedAt.getTime() / 1000, 10);
        if (decoded.iat < changedTimestamp) {
          return res.status(401).json({
            status: 'error',
            message: 'User recently changed password. Please log in again.'
          });
        }
      }

      // Grant access to protected route
      req.user = user;
      
      // Add organization context if user has one
      if (user.organization) {
        req.organizationId = user.organization;
      }
      
      next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid token. Please log in again.'
        });
      }
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          status: 'error',
          message: 'Token has expired. Please log in again.'
        });
      }
      throw error;
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during authentication'
    });
  }
};

// Restrict access to specific roles
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to perform this action'
      });
    }

    next();
  };
};

// Optional authentication - doesn't fail if no token
exports.optionalAuth = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
      try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if user still exists and is active
        const user = await User.findById(decoded.id).select('-password');
        if (user && user.isActive) {
          // Check if user changed password after token was issued
          if (user.passwordChangedAt) {
            const changedTimestamp = parseInt(user.passwordChangedAt.getTime() / 1000, 10);
            if (decoded.iat < changedTimestamp) {
              // Token is invalid, but we don't fail the request
              req.user = null;
              return next();
            }
          }
          req.user = user;
        } else {
          req.user = null;
        }
      } catch (error) {
        // Token is invalid, but we don't fail the request
        req.user = null;
      }
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    req.user = null;
    next();
  }
};

// Check if user owns resource or has admin access
exports.checkOwnership = (modelName, idField = '_id') => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          message: 'Authentication required'
        });
      }

      // Admins can access everything
      if (req.user.role === 'admin') {
        return next();
      }

      const resourceId = req.params[idField] || req.body[idField];
      if (!resourceId) {
        return res.status(400).json({
          status: 'error',
          message: 'Resource ID is required'
        });
      }

      // Import the model dynamically
      const Model = require(`../models/${modelName}`);
      const resource = await Model.findById(resourceId);

      if (!resource) {
        return res.status(404).json({
          status: 'error',
          message: 'Resource not found'
        });
      }

      // Check ownership based on model
      let isOwner = false;
      switch (modelName) {
        case 'User':
          isOwner = resource._id.toString() === req.user._id.toString();
          break;
        case 'Course':
          isOwner = resource.instructor.toString() === req.user._id.toString();
          break;
        case 'Assignment':
          isOwner = resource.instructor.toString() === req.user._id.toString();
          break;
        case 'Enrollment':
          isOwner = resource.student.toString() === req.user._id.toString() || 
                   resource.instructor.toString() === req.user._id.toString();
          break;
        case 'Department':
          isOwner = resource.head && resource.head.toString() === req.user._id.toString();
          break;
        default:
          // For other models, check if user ID field exists
          if (resource.userId) {
            isOwner = resource.userId.toString() === req.user._id.toString();
          } else if (resource.student) {
            isOwner = resource.student.toString() === req.user._id.toString();
          } else if (resource.instructor) {
            isOwner = resource.instructor.toString() === req.user._id.toString();
          }
      }

      if (!isOwner) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to access this resource'
        });
      }

      req.resource = resource;
      next();
    } catch (error) {
      console.error('Ownership check error:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Internal server error during ownership check'
      });
    }
  };
};

// Check if user can access course
exports.checkCourseAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required'
      });
    }

    const courseId = req.params.courseId || req.params.id || req.body.courseId;
    if (!courseId) {
      return res.status(400).json({
        status: 'error',
        message: 'Course ID is required'
      });
    }

    // Import the models
    const Course = require('../models/Course');
    const Enrollment = require('../models/Enrollment');

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    // Admins and instructors can access all courses
    if (req.user.role === 'admin' || req.user.role === 'instructor') {
      req.course = course;
      return next();
    }

    // Students need to be enrolled
    if (req.user.role === 'student') {
      const enrollment = await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
        status: 'active'
      });

      if (!enrollment) {
        return res.status(403).json({
          status: 'error',
          message: 'You are not enrolled in this course'
        });
      }

      req.course = course;
      req.enrollment = enrollment;
      return next();
    }

    // Department heads can access courses in their department
    if (req.user.role === 'department_head' && req.user.department) {
      if (course.department.toString() === req.user.department.toString()) {
        req.course = course;
        return next();
      }
    }

    return res.status(403).json({
      status: 'error',
      message: 'You do not have permission to access this course'
    });
  } catch (error) {
    console.error('Course access check error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error during course access check'
    });
  }
};

// Rate limiting middleware
exports.rateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const requests = new Map();

  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;

    // Clean old entries
    if (requests.has(ip)) {
      const userRequests = requests.get(ip).filter(time => time > windowStart);
      requests.set(ip, userRequests);
    }

    // Check rate limit
    if (!requests.has(ip)) {
      requests.set(ip, []);
    }

    const userRequests = requests.get(ip);
    if (userRequests.length >= maxRequests) {
      return res.status(429).json({
        status: 'error',
        message: 'Too many requests. Please try again later.'
      });
    }

    // Add current request
    userRequests.push(now);
    requests.set(ip, userRequests);

    // Set rate limit headers
    res.set({
      'X-RateLimit-Limit': maxRequests,
      'X-RateLimit-Remaining': maxRequests - userRequests.length,
      'X-RateLimit-Reset': new Date(now + windowMs).toISOString()
    });

    next();
  };
};

// Validate required fields
exports.validateRequired = (fields) => {
  return (req, res, next) => {
    const missingFields = [];
    
    fields.forEach(field => {
      if (!req.body[field] || (typeof req.body[field] === 'string' && req.body[field].trim() === '')) {
        missingFields.push(field);
      }
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }

    next();
  };
};

// Sanitize input data
exports.sanitizeInput = (req, res, next) => {
  // Sanitize string fields
  Object.keys(req.body).forEach(key => {
    if (typeof req.body[key] === 'string') {
      req.body[key] = req.body[key].trim();
    }
  });

  // Sanitize query parameters
  Object.keys(req.query).forEach(key => {
    if (typeof req.query[key] === 'string') {
      req.query[key] = req.query[key].trim();
    }
  });

  next();
}; 