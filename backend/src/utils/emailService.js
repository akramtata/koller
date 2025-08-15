const nodemailer = require('nodemailer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');
const Queue = require('bull');
const logger = require('./logger');

// Create email queue
const emailQueue = new Queue('email-queue', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379
  }
});

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Load email templates
const loadTemplate = async (templateName) => {
  const templatePath = path.join(__dirname, '../templates/emails', `${templateName}.hbs`);
  const template = await fs.readFile(templatePath, 'utf-8');
  return handlebars.compile(template);
};

// Email templates
const templates = {
  welcome: {
    subject: 'Welcome to JigJiga University LMS',
    template: 'welcome'
  },
  courseEnrollment: {
    subject: 'Course Enrollment Confirmation',
    template: 'course-enrollment'
  },
  assignmentSubmission: {
    subject: 'Assignment Submission Confirmation',
    template: 'assignment-submission'
  },
  examReminder: {
    subject: 'Upcoming Exam Reminder',
    template: 'exam-reminder'
  },
  notice: {
    subject: 'New Notice',
    template: 'notice'
  },
  passwordReset: {
    subject: 'Password Reset Request',
    template: 'password-reset'
  },
  gradeNotification: {
    subject: 'Grade Update Notification',
    template: 'grade-notification'
  }
};

// Process email queue
emailQueue.process(async (job) => {
  const { to, template, data, attachments } = job.data;

  try {
    const templateConfig = templates[template];
    if (!templateConfig) {
      throw new Error(`Template ${template} not found`);
    }

    const compiledTemplate = await loadTemplate(templateConfig.template);
    const html = compiledTemplate(data);

    const mailOptions = {
      from: `"JigJiga University LMS" <${process.env.EMAIL_FROM}>`,
      to,
      subject: templateConfig.subject,
      html,
      attachments
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Error sending email:', error);
    throw error;
  }
});

// Add email to queue
const queueEmail = async (options) => {
  const { to, template, data, attachments, priority = 'normal' } = options;

  const job = await emailQueue.add(
    { to, template, data, attachments },
    {
      priority: priority === 'high' ? 1 : 2,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000
      }
    }
  );

  return job;
};

// Send email immediately (without queue)
const sendEmail = async (options) => {
  const { to, template, data, attachments } = options;

  try {
    const templateConfig = templates[template];
    if (!templateConfig) {
      throw new Error(`Template ${template} not found`);
    }

    const compiledTemplate = await loadTemplate(templateConfig.template);
    const html = compiledTemplate(data);

    const mailOptions = {
      from: `"JigJiga University LMS" <${process.env.EMAIL_FROM}>`,
      to,
      subject: templateConfig.subject,
      html,
      attachments
    };

    const info = await transporter.sendMail(mailOptions);
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Error sending email:', error);
    throw error;
  }
};

// Email service methods
const emailService = {
  // User related
  sendWelcomeEmail: (user) => {
    return queueEmail({
      to: user.email,
      template: 'welcome',
      data: {
        name: user.firstName,
        loginUrl: `${process.env.FRONTEND_URL}/login`
      }
    });
  },

  sendPasswordResetEmail: (user, resetToken) => {
    return queueEmail({
      to: user.email,
      template: 'password-reset',
      data: {
        name: user.firstName,
        resetUrl: `${process.env.FRONTEND_URL}/reset-password/${resetToken}`
      }
    });
  },

  // Course related
  sendCourseEnrollmentEmail: (user, course) => {
    return queueEmail({
      to: user.email,
      template: 'course-enrollment',
      data: {
        name: user.firstName,
        courseName: course.title,
        courseUrl: `${process.env.FRONTEND_URL}/courses/${course.id}`
      }
    });
  },

  // Assignment related
  sendAssignmentSubmissionEmail: (user, assignment) => {
    return queueEmail({
      to: user.email,
      template: 'assignment-submission',
      data: {
        name: user.firstName,
        assignmentName: assignment.title,
        submissionUrl: `${process.env.FRONTEND_URL}/assignments/${assignment.id}/submissions`
      }
    });
  },

  // Exam related
  sendExamReminderEmail: (user, exam) => {
    return queueEmail({
      to: user.email,
      template: 'exam-reminder',
      data: {
        name: user.firstName,
        examName: exam.title,
        examDate: exam.startTime,
        examUrl: `${process.env.FRONTEND_URL}/exams/${exam.id}`
      }
    });
  },

  // Notice related
  sendNoticeEmail: (user, notice) => {
    return queueEmail({
      to: user.email,
      template: 'notice',
      data: {
        name: user.firstName,
        noticeTitle: notice.title,
        noticeContent: notice.content,
        noticeUrl: `${process.env.FRONTEND_URL}/notices/${notice.id}`
      }
    });
  },

  // Grade related
  sendGradeNotificationEmail: (user, submission) => {
    return queueEmail({
      to: user.email,
      template: 'grade-notification',
      data: {
        name: user.firstName,
        submissionType: submission.type,
        grade: submission.grade,
        feedback: submission.feedback,
        submissionUrl: `${process.env.FRONTEND_URL}/submissions/${submission.id}`
      }
    });
  }
};

module.exports = emailService; 