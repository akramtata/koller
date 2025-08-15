const Notice = require('../models/Notice');
const NoticeAcknowledgement = require('../models/NoticeAcknowledgement');
const User = require('../models/User');
const Department = require('../models/Department');
const Course = require('../models/Course');
const { AppError } = require('../middleware/errorHandler');

// Create a new notice
exports.createNotice = async (req, res, next) => {
  try {
    const {
      title,
      content,
      type,
      priority,
      startDate,
      endDate,
      isPinned,
      targetAudience,
      departmentId,
      courseId,
      isActive
    } = req.body;

    const notice = await Notice.create({
      title,
      content,
      type,
      priority,
      startDate,
      endDate,
      isPinned,
      targetAudience,
      departmentId,
      courseId,
      isActive,
      createdBy: req.user.id
    });

    res.status(201).json({ status: 'success', data: notice });
  } catch (error) {
    next(error);
  }
};

// Get all notices with filtering and pagination
exports.getNotices = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      priority,
      departmentId,
      courseId,
      isActive,
      isPinned,
      search
    } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (priority) filter.priority = priority;
    if (departmentId) filter.departmentId = departmentId;
    if (courseId) filter.courseId = courseId;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (isPinned !== undefined) filter.isPinned = isPinned === 'true';
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const notices = await Notice.find(filter)
      .populate('createdBy', 'firstName lastName email')
      .populate('departmentId', 'name code')
      .populate('courseId', 'title code')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Notice.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        notices,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get a single notice by ID
exports.getNoticeById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notice = await Notice.findById(id)
      .populate('createdBy', 'firstName lastName email')
      .populate('departmentId', 'name code')
      .populate('courseId', 'title code');
    
    if (!notice) return next(new AppError('Notice not found', 404));
    res.status(200).json({ status: 'success', data: notice });
  } catch (error) {
    next(error);
  }
};

// Update a notice
exports.updateNotice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const notice = await Notice.findByIdAndUpdate(id, updateData, { new: true });
    if (!notice) return next(new AppError('Notice not found', 404));
    res.status(200).json({ status: 'success', data: notice });
  } catch (error) {
    next(error);
  }
};

// Delete a notice
exports.deleteNotice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notice = await Notice.findByIdAndDelete(id);
    if (!notice) return next(new AppError('Notice not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Acknowledge a notice
exports.acknowledgeNotice = async (req, res, next) => {
  try {
    const { noticeId } = req.params;
    const { userId } = req.body;
    
    const acknowledgement = await NoticeAcknowledgement.create({
      noticeId,
      userId,
      acknowledgedAt: new Date()
    });
    
    res.status(201).json({ status: 'success', data: acknowledgement });
  } catch (error) {
    next(error);
  }
};

// Get notice acknowledgements
exports.getNoticeAcknowledgements = async (req, res, next) => {
  try {
    const { noticeId } = req.params;
    const acknowledgements = await NoticeAcknowledgement.find({ noticeId })
      .populate('userId', 'firstName lastName email');
    res.status(200).json({ status: 'success', data: acknowledgements });
  } catch (error) {
    next(error);
  }
}; 