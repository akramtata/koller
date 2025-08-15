const ForumTopic = require('../models/ForumTopic');
const ForumPost = require('../models/ForumPost');
const ForumInteraction = require('../models/ForumInteraction');
const User = require('../models/User');
const Course = require('../models/Course');
const { AppError } = require('../middleware/errorHandler');

// Create a new forum topic
exports.createTopic = async (req, res, next) => {
  try {
    const {
      title,
      content,
      courseId,
      category,
      tags,
      isPinned,
      isLocked
    } = req.body;

    const topic = await ForumTopic.create({
      title,
      content,
      courseId,
      category,
      tags,
      isPinned,
      isLocked,
      createdBy: req.user.id
    });

    res.status(201).json({ status: 'success', data: topic });
  } catch (error) {
    next(error);
  }
};

// Get all forum topics with filtering and pagination
exports.getTopics = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      courseId,
      category,
      isPinned,
      search
    } = req.query;

    const filter = {};
    if (courseId) filter.courseId = courseId;
    if (category) filter.category = category;
    if (isPinned !== undefined) filter.isPinned = isPinned === 'true';
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const topics = await ForumTopic.find(filter)
      .populate('createdBy', 'firstName lastName email')
      .populate('courseId', 'title code')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ isPinned: -1, createdAt: -1 });

    const total = await ForumTopic.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        topics,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single topic by ID
exports.getTopicById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const topic = await ForumTopic.findById(id)
      .populate('createdBy', 'firstName lastName email')
      .populate('courseId', 'title code');
    
    if (!topic) return next(new AppError('Topic not found', 404));
    res.status(200).json({ status: 'success', data: topic });
  } catch (error) {
    next(error);
  }
};

// Update a topic
exports.updateTopic = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const topic = await ForumTopic.findByIdAndUpdate(id, updateData, { new: true });
    if (!topic) return next(new AppError('Topic not found', 404));
    res.status(200).json({ status: 'success', data: topic });
  } catch (error) {
    next(error);
  }
};

// Delete a topic
exports.deleteTopic = async (req, res, next) => {
  try {
    const { id } = req.params;
    const topic = await ForumTopic.findByIdAndDelete(id);
    if (!topic) return next(new AppError('Topic not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Create a new forum post
exports.createPost = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const {
      content,
      parentId,
      isEdited
    } = req.body;

    const post = await ForumPost.create({
      topicId,
      content,
      parentId,
      isEdited,
      authorId: req.user.id
    });

    res.status(201).json({ status: 'success', data: post });
  } catch (error) {
    next(error);
  }
};

// Get posts for a topic
exports.getPostsByTopic = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const posts = await ForumPost.find({ topicId })
      .populate('authorId', 'firstName lastName email')
      .populate('editedBy', 'firstName lastName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: 1 });

    const total = await ForumPost.countDocuments({ topicId });

    res.status(200).json({
      status: 'success',
      data: {
        posts,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update a post
exports.updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    
    const post = await ForumPost.findByIdAndUpdate(
      id,
      { 
        content,
        isEdited: true,
        editedBy: req.user.id,
        editedAt: new Date()
      },
      { new: true }
    );
    
    if (!post) return next(new AppError('Post not found', 404));
    res.status(200).json({ status: 'success', data: post });
  } catch (error) {
    next(error);
  }
};

// Delete a post
exports.deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await ForumPost.findByIdAndDelete(id);
    if (!post) return next(new AppError('Post not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Add interaction (like, dislike, etc.)
exports.addInteraction = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { type } = req.body;
    
    const interaction = await ForumInteraction.create({
      postId,
      userId: req.user.id,
      type
    });
    
    res.status(201).json({ status: 'success', data: interaction });
  } catch (error) {
    next(error);
  }
};

// Get interactions for a post
exports.getPostInteractions = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const interactions = await ForumInteraction.find({ postId })
      .populate('userId', 'firstName lastName email');
    res.status(200).json({ status: 'success', data: interactions });
  } catch (error) {
    next(error);
  }
}; 