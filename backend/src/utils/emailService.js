const nodemailer = require('nodemailer');

// Initialize email transporter
const createTransporter = () => {
  if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('⚠️ Email service not configured. Email functionality will be disabled.');
    return null;
  }

  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
    // Gmail specific settings
    ...(process.env.EMAIL_HOST === 'smtp.gmail.com' && {
      service: 'gmail'
    })
  });
};

const transporter = createTransporter();

// Send email
const sendEmail = async (options) => {
  if (!transporter) {
    console.warn('Email service not configured. Skipping email send.');
    return { success: false, message: 'Email service not configured' };
  }

  try {
    const mailOptions = {
      from: `"TaTa LMS" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✅ Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw error;
  }
};

// Email templates
const templates = {
  welcome: (data) => `
    <h1>Welcome to TaTa LMS, ${data.name}!</h1>
    <p>Your account has been successfully created.</p>
    <p>You can now login at: <a href="${data.loginUrl}">${data.loginUrl}</a></p>
    <p>Thank you for joining us!</p>
  `,
  
  passwordReset: (data) => `
    <h1>Password Reset Request</h1>
    <p>Hello ${data.name},</p>
    <p>You requested to reset your password. Click the link below to reset it:</p>
    <p><a href="${data.resetUrl}">Reset Password</a></p>
    <p>This link will expire in 10 minutes.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `,
  
  courseEnrollment: (data) => `
    <h1>Course Enrollment Confirmation</h1>
    <p>Hello ${data.name},</p>
    <p>You have been enrolled in: <strong>${data.courseName}</strong></p>
    <p>View the course: <a href="${data.courseUrl}">${data.courseUrl}</a></p>
  `,
  
  assignmentSubmission: (data) => `
    <h1>Assignment Submission Confirmation</h1>
    <p>Hello ${data.name},</p>
    <p>Your submission for <strong>${data.assignmentName}</strong> has been received.</p>
    <p>View submission: <a href="${data.submissionUrl}">${data.submissionUrl}</a></p>
  `,
  
  examReminder: (data) => `
    <h1>Upcoming Exam Reminder</h1>
    <p>Hello ${data.name},</p>
    <p>You have an exam coming up: <strong>${data.examName}</strong></p>
    <p>Date: ${data.examDate}</p>
    <p>View exam: <a href="${data.examUrl}">${data.examUrl}</a></p>
  `,
  
  gradeNotification: (data) => `
    <h1>Grade Update</h1>
    <p>Hello ${data.name},</p>
    <p>Your ${data.submissionType} has been graded.</p>
    <p>Grade: <strong>${data.grade}/100</strong></p>
    ${data.feedback ? `<p>Feedback: ${data.feedback}</p>` : ''}
    <p>View details: <a href="${data.submissionUrl}">${data.submissionUrl}</a></p>
  `,
  
  notice: (data) => `
    <h1>${data.noticeTitle}</h1>
    <p>${data.noticeContent}</p>
    <p>View full notice: <a href="${data.noticeUrl}">${data.noticeUrl}</a></p>
  `,
  
  subscriptionConfirmation: (data) => `
    <h1>Subscription Confirmation</h1>
    <p>Hello ${data.name},</p>
    <p>Thank you for subscribing to <strong>${data.planName}</strong>!</p>
    <p>Your subscription is now active and will renew automatically.</p>
    <p>Manage subscription: <a href="${data.dashboardUrl}">${data.dashboardUrl}</a></p>
  `,
  
  paymentReceipt: (data) => `
    <h1>Payment Receipt</h1>
    <p>Hello ${data.name},</p>
    <p>Your payment of $${data.amount} has been processed successfully.</p>
    <p>Transaction ID: ${data.transactionId}</p>
    <p>Date: ${data.date}</p>
    <p>Thank you for your payment!</p>
  `
};

// Email service methods
const emailService = {
  // Send welcome email
  sendWelcomeEmail: async (user) => {
    return sendEmail({
      to: user.email,
      subject: 'Welcome to TaTa LMS',
      html: templates.welcome({
        name: user.firstName,
        loginUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/login`
      })
    });
  },

  // Send password reset email
  sendPasswordResetEmail: async (user, resetToken) => {
    return sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: templates.passwordReset({
        name: user.firstName,
        resetUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${resetToken}`
      })
    });
  },

  // Send course enrollment email
  sendCourseEnrollmentEmail: async (user, course) => {
    return sendEmail({
      to: user.email,
      subject: 'Course Enrollment Confirmation',
      html: templates.courseEnrollment({
        name: user.firstName,
        courseName: course.title,
        courseUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/courses/${course._id}`
      })
    });
  },

  // Send assignment submission confirmation
  sendAssignmentSubmissionEmail: async (user, assignment) => {
    return sendEmail({
      to: user.email,
      subject: 'Assignment Submission Confirmation',
      html: templates.assignmentSubmission({
        name: user.firstName,
        assignmentName: assignment.title,
        submissionUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/assignments/${assignment._id}`
      })
    });
  },

  // Send exam reminder
  sendExamReminderEmail: async (user, exam) => {
    return sendEmail({
      to: user.email,
      subject: 'Upcoming Exam Reminder',
      html: templates.examReminder({
        name: user.firstName,
        examName: exam.title,
        examDate: exam.startTime,
        examUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/exams/${exam._id}`
      })
    });
  },

  // Send grade notification
  sendGradeNotificationEmail: async (user, submission) => {
    return sendEmail({
      to: user.email,
      subject: 'Grade Update Notification',
      html: templates.gradeNotification({
        name: user.firstName,
        submissionType: submission.type,
        grade: submission.grade,
        feedback: submission.feedback,
        submissionUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/submissions/${submission._id}`
      })
    });
  },

  // Send notice email
  sendNoticeEmail: async (user, notice) => {
    return sendEmail({
      to: user.email,
      subject: notice.title,
      html: templates.notice({
        name: user.firstName,
        noticeTitle: notice.title,
        noticeContent: notice.content,
        noticeUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/notices/${notice._id}`
      })
    });
  },

  // Send subscription confirmation
  sendSubscriptionConfirmation: async (user, organization, plan) => {
    return sendEmail({
      to: user.email,
      subject: 'Subscription Confirmation',
      html: templates.subscriptionConfirmation({
        name: user.firstName,
        planName: plan.name,
        dashboardUrl: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard`
      })
    });
  },

  // Send payment receipt
  sendPaymentReceipt: async (user, payment) => {
    return sendEmail({
      to: user.email,
      subject: 'Payment Receipt',
      html: templates.paymentReceipt({
        name: user.firstName,
        amount: payment.amount,
        transactionId: payment._id,
        date: payment.createdAt
      })
    });
  },

  // Generic email sender
  sendEmail: sendEmail
};

module.exports = emailService;
