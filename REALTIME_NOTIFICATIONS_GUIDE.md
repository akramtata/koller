# 🔔 Real-Time Notifications - Implementation Guide

## Complete Real-Time Notification System for TaTa LMS

This guide explains how to use the real-time WebSocket notification system we've implemented.

---

## ✅ What's Already Implemented

### Backend (Ready to Use)

**WebSocket Server:**
- File: `backend/src/config/websocket.js`
- Automatically started with the application
- Handles authentication via JWT
- Supports subscriptions to channels

**Available Functions:**
```javascript
const { 
  sendNotification,
  notifyUsers,
  broadcastToRole,
  broadcastToAdmins
} = require('./config/websocket');
```

### Frontend (Ready to Use)

**WebSocket Hook:**
- File: `frontend/src/lib/websocket.ts`
- Automatically connects on user login
- Auto-reconnects on disconnect
- Supports real-time updates

**Usage:**
```typescript
const { sendMessage, lastMessage, isConnected } = useWebSocket(
  import.meta.env.VITE_WS_URL
);
```

---

## How It Works

### 1. Backend Sends Notification

When something happens (e.g., new assignment), the backend sends a notification:

```javascript
const { sendNotification } = require('./config/websocket');

// Send to specific user
sendNotification(userId, {
  type: 'assignment_created',
  title: 'New Assignment',
  message: 'You have a new assignment: Introduction to Computer Science',
  data: { assignmentId: '123', courseId: '456' },
  timestamp: new Date()
});
```

### 2. Frontend Receives Notification

The frontend automatically receives the notification:

```typescript
useEffect(() => {
  if (lastMessage) {
    // Handle notification
    if (lastMessage.type === 'assignment_created') {
      showNotification(lastMessage);
    }
  }
}, [lastMessage]);
```

---

## Implementation Examples

### Example 1: New Assignment Notification

**Backend** (in assignment controller):
```javascript
const { sendNotification } = require('../config/websocket');
const Assignment = require('../models/Assignment');

exports.createAssignment = async (req, res) => {
  // Create assignment
  const assignment = await Assignment.create(req.body);
  
  // Get all students enrolled in the course
  const enrollments = await Enrollment.find({ 
    course: assignment.course,
    status: 'active'
  }).populate('student');
  
  // Notify all students
  const userIds = enrollments.map(e => e.student._id);
  notifyUsers(userIds, {
    type: 'assignment_created',
    title: 'New Assignment',
    message: `New assignment: ${assignment.title}`,
    data: {
      assignmentId: assignment._id,
      courseId: assignment.course
    },
    actionUrl: `/assignments/${assignment._id}`,
    timestamp: new Date()
  });
  
  res.json({ success: true, data: assignment });
};
```

**Frontend** (notification component):
```typescript
const { lastMessage } = useWebSocket(import.meta.env.VITE_WS_URL);

useEffect(() => {
  if (lastMessage?.type === 'assignment_created') {
    toast.success(`New Assignment: ${lastMessage.message}`);
    // You can also update local state, redirect, etc.
  }
}, [lastMessage]);
```

### Example 2: Grade Notification

**Backend**:
```javascript
exports.gradeSubmission = async (req, res) => {
  const submission = await Submission.findById(req.params.id);
  submission.grade = req.body.grade;
  submission.feedback = req.body.feedback;
  await submission.save();
  
  // Notify student about grade
  sendNotification(submission.student, {
    type: 'grade_received',
    title: 'Grade Posted',
    message: `Your ${submission.assignment.title} has been graded: ${submission.grade}/100`,
    data: {
      submissionId: submission._id,
      grade: submission.grade
    },
    actionUrl: `/submissions/${submission._id}`,
    timestamp: new Date()
  });
  
  res.json({ success: true, data: submission });
};
```

### Example 3: Exam Reminder

**Backend** (scheduled job):
```javascript
const cron = require('node-cron');

// Send exam reminders 1 hour before exam
cron.schedule('0 * * * *', async () => {
  const oneHourLater = new Date(Date.now() + 60 * 60 * 1000);
  
  const exams = await Exam.find({
    startTime: {
      $gte: new Date(),
      $lte: oneHourLater
    }
  });
  
  for (const exam of exams) {
    const enrollments = await Enrollment.find({ 
      course: exam.course,
      status: 'active'
    }).populate('student');
    
    const userIds = enrollments.map(e => e.student._id);
    
    notifyUsers(userIds, {
      type: 'exam_reminder',
      title: 'Upcoming Exam',
      message: `Exam "${exam.title}" starts in 1 hour`,
      data: {
        examId: exam._id,
        courseId: exam.course
      },
      actionUrl: `/exams/${exam._id}`,
      timestamp: new Date()
    });
  }
});
```

### Example 4: Announcement to All Users

**Backend**:
```javascript
const { broadcast } = require('../config/websocket');

exports.broadcastAnnouncement = async (req, res) => {
  const announcement = req.body;
  
  // Broadcast to all connected users
  broadcast({
    type: 'announcement',
    title: announcement.title,
    message: announcement.content,
    data: {
      announcementId: announcement._id
    },
    timestamp: new Date()
  });
  
  res.json({ success: true });
};
```

---

## Notification Types

### Built-in Notification Types

1. **`assignment_created`** - New assignment posted
2. **`assignment_submitted`** - Assignment submitted successfully
3. **`grade_received`** - Grade posted for submission
4. **`exam_reminder`** - Upcoming exam reminder
5. **`course_enrolled`** - Successfully enrolled in course
6. **`announcement`** - Important announcement
7. **`forum_reply`** - Reply to forum post
8. **`deadline_warning`** - Deadline approaching
9. **`payment_success`** - Payment successful
10. **`subscription_expiring`** - Subscription ending soon

### Custom Notification Types

You can create any custom notification type:

```javascript
sendNotification(userId, {
  type: 'custom_event',
  title: 'Custom Event',
  message: 'This is a custom notification',
  data: { /* custom data */ }
});
```

---

## Frontend Notification UI

### Create Notification Component

Create `frontend/src/components/NotificationBell.tsx`:

```typescript
import { useState, useEffect } from 'react';
import { useWebSocket } from '../lib/websocket';
import { Bell, X } from 'lucide-react';

interface Notification {
  type: string;
  title: string;
  message: string;
  data?: any;
  timestamp: string;
}

const NotificationBell = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const { lastMessage } = useWebSocket(import.meta.env.VITE_WS_URL);

  useEffect(() => {
    if (lastMessage?.type === 'notification') {
      const notification = lastMessage.payload;
      setNotifications(prev => [notification, ...prev]);
    }
  }, [lastMessage]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-gray-100 rounded-full"
      >
        <Bell className="w-6 h-6" />
        {notifications.length > 0 && (
          <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg z-50">
          <div className="p-4 border-b flex justify-between">
            <h3 className="font-semibold">Notifications</h3>
            <button onClick={() => setIsOpen(false)}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-gray-500">No notifications</p>
            ) : (
              notifications.map((notif, idx) => (
                <div key={idx} className="p-4 border-b hover:bg-gray-50">
                  <h4 className="font-semibold">{notif.title}</h4>
                  <p className="text-sm text-gray-600">{notif.message}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(notif.timestamp).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
```

---

## Testing Notifications

### Test WebSocket Connection

1. Start backend: `cd backend && npm run dev`
2. Start frontend: `cd frontend && npm run dev`
3. Open browser console
4. Login
5. Should see: `✅ WebSocket connected`

### Test Sending Notification

In backend, create test endpoint:

```javascript
// In routes/adminRoutes.js
const { sendNotification } = require('../config/websocket');

router.post('/test-notification', protect, async (req, res) => {
  sendNotification(req.user._id, {
    type: 'test',
    title: 'Test Notification',
    message: 'This is a test notification!',
    timestamp: new Date()
  });
  
  res.json({ message: 'Notification sent' });
});
```

Test it:
```bash
curl -X POST http://localhost:5000/api/admin/test-notification \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

You should receive the notification in the frontend!

---

## Best Practices

### 1. Don't Spam Users

Only send important notifications:
- ✅ Graded assignments
- ✅ New assignments
- ✅ Upcoming deadlines
- ❌ Every single forum reply
- ❌ Minor UI interactions

### 2. Include Action URLs

Always include an action URL so users can quickly navigate:
```javascript
{
  type: 'assignment_created',
  message: 'New assignment posted',
  actionUrl: '/assignments/123'  // ✅ Users can click to go directly
}
```

### 3. Use Appropriate Types

Use consistent notification types for filtering:
```typescript
// Frontend
if (lastMessage?.type === 'assignment_created') {
  // Handle assignment notifications
} else if (lastMessage?.type === 'grade_received') {
  // Handle grade notifications
}
```

### 4. Store Notifications

Consider storing notifications in database:
```javascript
// When sending notification
const notification = new Notification({
  user: userId,
  type: 'assignment_created',
  title: 'New Assignment',
  message: message,
  read: false,
  timestamp: new Date()
});
await notification.save();
```

### 5. Batch Notifications

For multiple users, use `notifyUsers` instead of multiple `sendNotification` calls:
```javascript
// ❌ Bad
for (const userId of userIds) {
  sendNotification(userId, notification);
}

// ✅ Good
notifyUsers(userIds, notification);
```

---

## Summary

✅ **Backend:** WebSocket server with `sendNotification`, `notifyUsers`, `broadcastToRole`
✅ **Frontend:** WebSocket hook with automatic reconnection
✅ **Examples:** Assignment, exam, grade notifications
✅ **UI Component:** Notification bell component template

Your real-time notification system is ready to use! 🎉

Just integrate the examples into your controllers and add the notification UI to your frontend.

