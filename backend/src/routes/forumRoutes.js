const express = require('express');
const router = express.Router();
const forumController = require('../controllers/forumController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Topic routes
router.post(
  '/topics',
  protect,
  restrictTo('student', 'instructor', 'admin'),
  validate({
    title: 'required|string|min:3|max:200',
    content: 'required|string',
    courseId: 'required|string',
    category: 'required|enum:general,academic,technical,off-topic',
    tags: 'array',
    isPinned: 'boolean',
    isLocked: 'boolean'
  }),
  forumController.createTopic
);

router.get(
  '/topics',
  protect,
  forumController.getTopics
);

router.get(
  '/topics/:id',
  protect,
  forumController.getTopicById
);

router.patch(
  '/topics/:id',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    title: 'string|min:3|max:200',
    content: 'string',
    category: 'enum:general,academic,technical,off-topic',
    tags: 'array',
    isPinned: 'boolean',
    isLocked: 'boolean'
  }),
  forumController.updateTopic
);

router.delete(
  '/topics/:id',
  protect,
  restrictTo('instructor', 'admin'),
  forumController.deleteTopic
);

// Post routes
router.post(
  '/topics/:topicId/posts',
  protect,
  restrictTo('student', 'instructor', 'admin'),
  validate({
    content: 'required|string',
    parentId: 'string',
    isEdited: 'boolean'
  }),
  forumController.createPost
);

router.get(
  '/topics/:topicId/posts',
  protect,
  forumController.getPostsByTopic
);

router.patch(
  '/posts/:id',
  protect,
  restrictTo('student', 'instructor', 'admin'),
  validate({
    content: 'required|string'
  }),
  forumController.updatePost
);

router.delete(
  '/posts/:id',
  protect,
  restrictTo('student', 'instructor', 'admin'),
  forumController.deletePost
);

// Interaction routes
router.post(
  '/posts/:postId/interactions',
  protect,
  restrictTo('student', 'instructor', 'admin'),
  validate({
    type: 'required|enum:like,dislike,flag'
  }),
  forumController.addInteraction
);

router.get(
  '/posts/:postId/interactions',
  protect,
  forumController.getPostInteractions
);

module.exports = router; 