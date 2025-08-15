const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Routes
router.post('/register', 
  validate({
    firstName: 'required|string|min:2',
    lastName: 'required|string|min:2',
    email: 'required|string',
    password: 'required|string|min:8',
    role: 'required|enum:student,instructor,admin,department_head,exam_committee,moderator'
  }),
  authController.register
);

router.post('/login',
  validate({
    email: 'required|string',
    password: 'required|string'
  }),
  authController.login
);

router.post('/forgot-password',
  validate({
    email: 'required|string'
  }),
  authController.forgotPassword
);

router.patch('/reset-password/:token',
  validate({
    password: 'required|string|min:8'
  }),
  authController.resetPassword
);

// Protected routes
router.use(protect);
router.patch('/update-password',
  validate({
    currentPassword: 'required|string',
    newPassword: 'required|string|min:8'
  }),
  authController.updatePassword
);

// Add this route to get the current user
router.get('/me', authController.getMe);

module.exports = router; 