const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Notice routes
router.post(
  '/',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    title: 'required|string|min:3|max:200',
    content: 'required|string',
    type: 'required|enum:general,academic,event,emergency,maintenance',
    priority: 'required|enum:low,medium,high,urgent',
    startDate: 'required|date',
    endDate: 'date',
    isPinned: 'boolean',
    targetAudience: 'object',
    departmentId: 'string',
    courseId: 'string',
    isActive: 'boolean'
  }),
  noticeController.createNotice
);

router.get(
  '/',
  protect,
  noticeController.getNotices
);

router.get(
  '/:id',
  protect,
  noticeController.getNoticeById
);

router.patch(
  '/:id',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    title: 'string|min:3|max:200',
    content: 'string',
    type: 'enum:general,academic,event,emergency,maintenance',
    priority: 'enum:low,medium,high,urgent',
    startDate: 'date',
    endDate: 'date',
    isPinned: 'boolean',
    targetAudience: 'object',
    departmentId: 'string',
    courseId: 'string',
    isActive: 'boolean'
  }),
  noticeController.updateNotice
);

router.delete(
  '/:id',
  protect,
  restrictTo('instructor', 'admin'),
  noticeController.deleteNotice
);

// Acknowledgement route
router.post(
  '/:noticeId/acknowledge',
  protect,
  noticeController.acknowledgeNotice
);

// Get acknowledgements route
router.get(
  '/:noticeId/acknowledgements',
  protect,
  noticeController.getNoticeAcknowledgements
);

module.exports = router; 