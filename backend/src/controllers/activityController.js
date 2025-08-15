const Activity = require('../models/Activity');
const { AppError } = require('../middleware/errorHandler');

// Create a new activity
exports.createActivity = async (userId, type, description, metadata = {}) => {
  try {
    const activity = new Activity({
      userId,
      type,
      description,
      metadata
    });
    await activity.save();
    return activity;
  } catch (error) {
    console.error('Error creating activity:', error);
    // Don't throw error for activity creation failures
    return null;
  }
};

// Get activities for a user
exports.getUserActivities = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { limit = 10, type, page = 1 } = req.query;
    
    const filter = { userId };
    if (type) filter.type = type;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const activities = await Activity.find(filter)
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Activity.countDocuments(filter);
    
    res.status(200).json({
      status: 'success',
      data: {
        activities,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get recent activities (for dashboard)
exports.getRecentActivities = async (req, res, next) => {
  try {
    const { userId, limit = 10, type } = req.query;
    
    if (!userId) {
      return next(new AppError('User ID is required', 400));
    }
    
    const filter = { userId };
    if (type) filter.type = type;
    
    const activities = await Activity.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
    
    res.status(200).json({
      status: 'success',
      data: { activities }
    });
  } catch (error) {
    next(error);
  }
};

// Mark activity as read
exports.markActivityAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const activity = await Activity.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );
    
    if (!activity) {
      return next(new AppError('Activity not found', 404));
    }
    
    res.status(200).json({
      status: 'success',
      data: activity
    });
  } catch (error) {
    next(error);
  }
};

// Mark all activities as read for a user
exports.markAllActivitiesAsRead = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    await Activity.updateMany(
      { userId, isRead: false },
      { isRead: true }
    );
    
    res.status(200).json({
      status: 'success',
      message: 'All activities marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// Delete old activities (cleanup)
exports.cleanupOldActivities = async (req, res, next) => {
  try {
    const { days = 90 } = req.query;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));
    
    const result = await Activity.deleteMany({
      timestamp: { $lt: cutoffDate }
    });
    
    res.status(200).json({
      status: 'success',
      message: `Deleted ${result.deletedCount} old activities`,
      data: { deletedCount: result.deletedCount }
    });
  } catch (error) {
    next(error);
  }
};
