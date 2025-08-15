const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Resource routes
router.post(
  '/',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    title: 'required|string|min:3|max:200',
    description: 'required|string',
    type: 'required|enum:document,video,link,image,other',
    url: 'required|string',
    fileName: 'string',
    fileSize: 'integer',
    fileType: 'string',
    courseId: 'required|string',
    tags: 'array',
    isPublic: 'boolean'
  }),
  resourceController.createResource
);

router.get(
  '/',
  protect,
  resourceController.getResources
);

router.get(
  '/:id',
  protect,
  resourceController.getResourceById
);

router.patch(
  '/:id',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    title: 'string|min:3|max:200',
    description: 'string',
    type: 'enum:document,video,link,image,other',
    url: 'string',
    fileName: 'string',
    fileSize: 'integer',
    fileType: 'string',
    tags: 'array',
    isPublic: 'boolean'
  }),
  resourceController.updateResource
);

router.delete(
  '/:id',
  protect,
  restrictTo('instructor', 'admin'),
  resourceController.deleteResource
);

// Course-specific resources
router.get(
  '/course/:courseId',
  protect,
  resourceController.getResourcesByCourse
);

// User-specific resources
router.get(
  '/user/:userId',
  protect,
  resourceController.getResourcesByUser
);

module.exports = router; 