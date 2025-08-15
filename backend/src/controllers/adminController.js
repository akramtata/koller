const User = require('../models/User');
const Course = require('../models/Course');
const Department = require('../models/Department');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Resource = require('../models/Resource');
const Notice = require('../models/Notice');
const CourseEnrollment = require('../models/CourseEnrollment');
const { AppError } = require('../middleware/errorHandler');

// Get admin dashboard statistics
exports.getAdminDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCourses,
      totalDepartments,
      totalAssignments,
      totalExams,
      totalResources,
      totalNotices,
      pendingEnrollments
    ] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Department.countDocuments(),
      Assignment.countDocuments(),
      Exam.countDocuments(),
      Resource.countDocuments(),
      Notice.countDocuments(),
      CourseEnrollment.countDocuments({ status: 'pending' })
    ]);

    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    const courseStats = await Course.aggregate([
      {
        $group: {
          _id: '$isActive',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        overview: {
          totalUsers,
          totalCourses,
          totalDepartments,
          totalAssignments,
          totalExams,
          totalResources,
          totalNotices,
          pendingEnrollments
        },
        userStats,
        courseStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get all users with pagination and filtering
exports.getAllUsers = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      role,
      isActive,
      search
    } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(filter);

    res.status(200).json({
      status: 'success',
      data: {
        users,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update user role
exports.updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

// Toggle user status
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    
    if (!user) return next(new AppError('User not found', 404));
    
    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({ 
      status: 'success', 
      data: { 
        user: user.toObject({ transform: (doc, ret) => { delete ret.password; return ret; } })
      } 
    });
  } catch (error) {
    next(error);
  }
};

// Get all departments
exports.getAllDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.status(200).json({ status: 'success', data: departments });
  } catch (error) {
    next(error);
  }
};

// Create department
exports.createDepartment = async (req, res, next) => {
  try {
    const { name, code, description } = req.body;
    const department = await Department.create({ name, code, description });
    res.status(201).json({ status: 'success', data: department });
  } catch (error) {
    next(error);
  }
};

// Update department
exports.updateDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const department = await Department.findByIdAndUpdate(id, updateData, { new: true });
    if (!department) return next(new AppError('Department not found', 404));
    res.status(200).json({ status: 'success', data: department });
  } catch (error) {
    next(error);
  }
};

// Delete department
exports.deleteDepartment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const department = await Department.findByIdAndDelete(id);
    if (!department) return next(new AppError('Department not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Get system logs (placeholder - implement actual logging)
exports.getSystemLogs = async (req, res, next) => {
  try {
    // This would typically fetch from a logging service or database
    res.status(200).json({
      status: 'success',
      data: {
        message: 'System logs functionality to be implemented',
        logs: []
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get pending enrollments
exports.getPendingEnrollments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const enrollments = await CourseEnrollment.find({ status: 'pending' })
      .populate('userId', 'firstName lastName email')
      .populate('courseId', 'title code')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await CourseEnrollment.countDocuments({ status: 'pending' });

    res.status(200).json({
      status: 'success',
      data: {
        enrollments,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Approve enrollment
exports.approveEnrollment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const enrollment = await CourseEnrollment.findByIdAndUpdate(
      id,
      { status: 'approved' },
      { new: true }
    ).populate('userId', 'firstName lastName email')
     .populate('courseId', 'title code');

    if (!enrollment) return next(new AppError('Enrollment not found', 404));
    res.status(200).json({ status: 'success', data: enrollment });
  } catch (error) {
    next(error);
  }
};

// Reject enrollment
exports.rejectEnrollment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const enrollment = await CourseEnrollment.findByIdAndUpdate(
      id,
      { 
        status: 'rejected',
        rejectionReason: reason
      },
      { new: true }
    ).populate('userId', 'firstName lastName email')
     .populate('courseId', 'title code');

    if (!enrollment) return next(new AppError('Enrollment not found', 404));
    res.status(200).json({ status: 'success', data: enrollment });
  } catch (error) {
    next(error);
  }
}; 