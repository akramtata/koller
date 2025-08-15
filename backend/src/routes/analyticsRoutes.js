const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { protect, restrictTo } = require('../middleware/auth');

// Protect all analytics routes
router.use(protect);
router.use(restrictTo('instructor', 'admin'));

// System statistics
router.get('/system', analyticsController.getSystemStats);

// User statistics
router.get('/users', analyticsController.getUserStats);

// Course statistics
router.get('/courses', analyticsController.getCourseStats);

// Assignment statistics
router.get('/assignments', analyticsController.getAssignmentStats);

// Exam statistics
router.get('/exams', analyticsController.getExamStats);

// Resource statistics
router.get('/resources', analyticsController.getResourceStats);

// Forum statistics
router.get('/forum', analyticsController.getForumStats);

module.exports = router; 