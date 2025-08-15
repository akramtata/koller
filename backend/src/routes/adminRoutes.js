const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, restrictTo } = require('../middleware/auth');

// Protect all admin routes
router.use(protect);
router.use(restrictTo('admin'));

// Dashboard
router.get('/dashboard', adminController.getAdminDashboard);

// User management
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/status', adminController.toggleUserStatus);

// Department management
router.get('/departments', adminController.getAllDepartments);
router.post('/departments', adminController.createDepartment);
router.patch('/departments/:id', adminController.updateDepartment);
router.delete('/departments/:id', adminController.deleteDepartment);

// System management
router.get('/logs', adminController.getSystemLogs);

// Enrollment management
router.get('/enrollments/pending', adminController.getPendingEnrollments);
router.patch('/enrollments/:id/approve', adminController.approveEnrollment);
router.patch('/enrollments/:id/reject', adminController.rejectEnrollment);

module.exports = router; 