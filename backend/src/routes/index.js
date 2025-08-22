const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const courseRoutes = require('./courseRoutes');
const assignmentRoutes = require('./assignmentRoutes');
const resourceRoutes = require('./resourceRoutes');
const discussionRoutes = require('./discussionRoutes');
const examRoutes = require('./examRoutes');
const noticeRoutes = require('./noticeRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const departmentRoutes = require('./departmentRoutes');
const forumRoutes = require('./forumRoutes');
const adminRoutes = require('./adminRoutes');
const activityRoutes = require('./activityRoutes');
const enrollmentRoutes = require('./enrollmentRoutes');
const subscriptionRoutes = require('./subscription');

const router = express.Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/courses', courseRoutes);
router.use('/assignments', assignmentRoutes);
router.use('/resources', resourceRoutes);
router.use('/discussions', discussionRoutes);
router.use('/exams', examRoutes);
router.use('/notices', noticeRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/departments', departmentRoutes);
router.use('/forum', forumRoutes);
router.use('/admin', adminRoutes);
router.use('/activities', activityRoutes);
router.use('/enrollments', enrollmentRoutes);
router.use('/subscriptions', subscriptionRoutes);

module.exports = router; 