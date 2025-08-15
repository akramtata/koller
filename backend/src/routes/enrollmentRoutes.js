const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const { protect, restrictTo } = require('../middleware/auth');

// Protect all enrollment routes
router.use(protect);

// Get all enrollments (with filtering)
router.get('/', enrollmentController.getAllEnrollments);

// Get enrollments for a specific user
router.get('/user/:userId', enrollmentController.getUserEnrollments);

// Get enrollments for a specific course
router.get('/course/:courseId', enrollmentController.getCourseEnrollments);

// Create new enrollment
router.post('/', enrollmentController.createEnrollment);

// Update enrollment status
router.patch('/:id', enrollmentController.updateEnrollmentStatus);

// Delete enrollment
router.delete('/:id', restrictTo('admin', 'instructor'), enrollmentController.deleteEnrollment);

module.exports = router;
