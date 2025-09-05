const SupportTicket = require('../models/SupportTicket');
const User = require('../models/User');
const nodemailer = require('nodemailer');

// Create support ticket
const createSupportTicket = async (req, res) => {
  try {
    const { subject, description, priority, category } = req.body;
    const userId = req.user.id;

    const ticket = new SupportTicket({
      user: userId,
      subject,
      description,
      priority: priority || 'medium',
      category: category || 'general',
      status: 'open'
    });

    await ticket.save();

    // Send email notification to support team
    await sendSupportNotification(ticket);

    res.status(201).json({
      success: true,
      message: 'Support ticket created successfully',
      ticket: ticket
    });
  } catch (error) {
    console.error('Create support ticket error:', error);
    res.status(500).json({ message: 'Failed to create support ticket' });
  }
};

// Get user's support tickets
const getUserTickets = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, limit = 10 } = req.query;

    const query = { user: userId };
    if (status) query.status = status;

    const tickets = await SupportTicket.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    const total = await SupportTicket.countDocuments(query);

    res.json({
      success: true,
      tickets,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({ message: 'Failed to get support tickets' });
  }
};

// Get all tickets (admin)
const getAllTickets = async (req, res) => {
  try {
    const { status, priority, category, page = 1, limit = 10 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    const tickets = await SupportTicket.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('user', 'name email');

    const total = await SupportTicket.countDocuments(query);

    res.json({
      success: true,
      tickets,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get all tickets error:', error);
    res.status(500).json({ message: 'Failed to get support tickets' });
  }
};

// Update ticket status
const updateTicketStatus = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status, response } = req.body;

    const ticket = await SupportTicket.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    ticket.status = status;
    if (response) {
      ticket.responses.push({
        message: response,
        responder: req.user.id,
        timestamp: new Date()
      });
    }

    await ticket.save();

    // Send email to user if ticket is resolved
    if (status === 'resolved') {
      await sendTicketResolutionEmail(ticket);
    }

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      ticket
    });
  } catch (error) {
    console.error('Update ticket error:', error);
    res.status(500).json({ message: 'Failed to update ticket' });
  }
};

// Send support notification email
const sendSupportNotification = async (ticket) => {
  try {
    const transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: 'support@tata-university-lms.com',
      subject: `New Support Ticket: ${ticket.subject}`,
      html: `
        <h2>New Support Ticket</h2>
        <p><strong>Ticket ID:</strong> ${ticket._id}</p>
        <p><strong>User:</strong> ${ticket.user.name}</p>
        <p><strong>Email:</strong> ${ticket.user.email}</p>
        <p><strong>Subject:</strong> ${ticket.subject}</p>
        <p><strong>Priority:</strong> ${ticket.priority}</p>
        <p><strong>Category:</strong> ${ticket.category}</p>
        <p><strong>Description:</strong></p>
        <p>${ticket.description}</p>
        <p><strong>Created:</strong> ${ticket.createdAt}</p>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Send support notification error:', error);
  }
};

// Send ticket resolution email
const sendTicketResolutionEmail = async (ticket) => {
  try {
    const transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: ticket.user.email,
      subject: `Support Ticket Resolved: ${ticket.subject}`,
      html: `
        <h2>Support Ticket Resolved</h2>
        <p>Your support ticket has been resolved.</p>
        <p><strong>Ticket ID:</strong> ${ticket._id}</p>
        <p><strong>Subject:</strong> ${ticket.subject}</p>
        <p><strong>Status:</strong> ${ticket.status}</p>
        <p>Thank you for using TaTa University LMS!</p>
      `
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Send resolution email error:', error);
  }
};

module.exports = {
  createSupportTicket,
  getUserTickets,
  getAllTickets,
  updateTicketStatus
};
