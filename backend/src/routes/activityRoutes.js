const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

// Protect all activity routes
router.use(protect);

// Get recent activities for dashboard
router.get('/', activityController.getRecentActivities);

// Get activities for a specific user
router.get('/user/:userId', activityController.getUserActivities);

// Mark activity as read
router.patch('/:id/read', activityController.markActivityAsRead);

// Mark all activities as read for a user
router.patch('/user/:userId/read-all', activityController.markAllActivitiesAsRead);

// Cleanup old activities (admin only)
router.delete('/cleanup', activityController.cleanupOldActivities);

module.exports = router;
