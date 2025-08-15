const Resource = require('../models/Resource');
const Course = require('../models/Course');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

// Create a new resource
exports.createResource = async (req, res, next) => {
  try {
    const {
      title,
      description,
      type,
      url,
      fileName,
      fileSize,
      fileType,
      courseId,
      tags,
      isPublic
    } = req.body;

    const resource = await Resource.create({
      title,
      description,
      type,
      url,
      fileName,
      fileSize,
      fileType,
      courseId,
      tags,
      isPublic,
      uploadedBy: req.user.id
    });

    res.status(201).json({ status: 'success', data: resource });
  } catch (error) {
    next(error);
  }
};

// Get all resources with filtering and pagination
exports.getResources = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      courseId,
      type,
      isPublic,
      search
    } = req.query;

    const filter = {};
    if (courseId) filter.courseId = courseId;
    if (type) filter.type = type;
    if (isPublic !== undefined) filter.isPublic = isPublic === 'true';
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const resources = await Resource.find(filter)
      .populate('courseId', 'title code')
      .populate('uploadedBy', 'firstName lastName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Resource.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        resources,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single resource by ID
exports.getResourceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const resource = await Resource.findById(id)
      .populate('courseId', 'title code')
      .populate('uploadedBy', 'firstName lastName email');
    
    if (!resource) return next(new AppError('Resource not found', 404));
    res.status(200).json({ status: 'success', data: resource });
  } catch (error) {
    next(error);
  }
};

// Update a resource
exports.updateResource = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const resource = await Resource.findByIdAndUpdate(id, updateData, { new: true });
    if (!resource) return next(new AppError('Resource not found', 404));
    res.status(200).json({ status: 'success', data: resource });
  } catch (error) {
    next(error);
  }
};

// Delete a resource
exports.deleteResource = async (req, res, next) => {
  try {
    const { id } = req.params;
    const resource = await Resource.findByIdAndDelete(id);
    if (!resource) return next(new AppError('Resource not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Get resources by course
exports.getResourcesByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { type, isPublic } = req.query;

    const filter = { courseId };
    if (type) filter.type = type;
    if (isPublic !== undefined) filter.isPublic = isPublic === 'true';

    const resources = await Resource.find(filter)
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ status: 'success', data: resources });
  } catch (error) {
    next(error);
  }
};

// Get resources by user
exports.getResourcesByUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const resources = await Resource.find({ uploadedBy: userId })
      .populate('courseId', 'title code')
      .sort({ createdAt: -1 });

    res.status(200).json({ status: 'success', data: resources });
  } catch (error) {
    next(error);
  }
}; 