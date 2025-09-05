const express = require('express');
const router = express.Router();
const supportController = require('../controllers/supportController');
const { protect, authorize } = require('../middleware/auth');

// Create support ticket
router.post('/tickets', protect, supportController.createSupportTicket);

// Get user's tickets
router.get('/tickets', protect, supportController.getUserTickets);

// Get all tickets (admin only)
router.get('/admin/tickets', protect, authorize('admin'), supportController.getAllTickets);

// Update ticket status (admin only)
router.put('/admin/tickets/:ticketId', protect, authorize('admin'), supportController.updateTicketStatus);

module.exports = router;
