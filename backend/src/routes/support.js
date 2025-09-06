const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const { protect, restrictTo } = require('../middleware/auth');

// Create support ticket
router.post('/tickets', protect, supportController.createSupportTicket);

// Get user's tickets
router.get('/tickets', protect, supportController.getUserTickets);

// Get all tickets (admin only)
router.get('/admin/tickets', protect, restrictTo('admin'), supportController.getAllTickets);

// Update ticket status (admin only)
router.put('/admin/tickets/:ticketId', protect, restrictTo('admin'), supportController.updateTicketStatus);

module.exports = router;
