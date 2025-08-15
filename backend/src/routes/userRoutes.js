const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, restrictTo } = require('../middleware/auth');

// Protect all user routes
router.use(protect);

// Get all users (admin only)
router.get('/', restrictTo('admin'), userController.getAllUsers);

// Get user by ID
router.get('/:id', userController.getUserById);

// Update user profile
router.patch('/:id', userController.updateUser);

// Delete user (admin only)
router.delete('/:id', restrictTo('admin'), userController.deleteUser);

// Get user statistics
router.get('/:id/stats', userController.getUserStats);

// Get student courses
router.get('/students/:id/courses', userController.getStudentCourses);

// Get student assignments
router.get('/students/:id/assignments', userController.getStudentAssignments);

// Get student exams
router.get('/students/:id/exams', userController.getStudentExams);

module.exports = router; 