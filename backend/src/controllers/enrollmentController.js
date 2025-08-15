const CourseEnrollment = require('../models/CourseEnrollment');
const Course = require('../models/Course');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');
const activityController = require('./activityController');

// Get all enrollments with filtering
exports.getAllEnrollments = async (req, res, next) => {
  try {
    const { userId, courseId, status, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (userId) filter.userId = userId;
    if (courseId) filter.courseId = courseId;
    if (status) filter.status = status;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const enrollments = await CourseEnrollment.find(filter)
      .populate('userId', 'firstName lastName email studentId')
      .populate('courseId', 'title code semester academicYear')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await CourseEnrollment.countDocuments(filter);
    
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

// Get enrollments for a specific user
exports.getUserEnrollments = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { userId };
    if (status) filter.status = status;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const enrollments = await CourseEnrollment.find(filter)
      .populate('courseId', 'title code semester academicYear instructorId departmentId')
      .populate('courseId.instructorId', 'firstName lastName email')
      .populate('courseId.departmentId', 'name')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await CourseEnrollment.countDocuments(filter);
    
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

// Get enrollments for a specific course
exports.getCourseEnrollments = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { courseId };
    if (status) filter.status = status;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const enrollments = await CourseEnrollment.find(filter)
      .populate('userId', 'firstName lastName email studentId')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    const total = await CourseEnrollment.countDocuments(filter);
    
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

// Create a new enrollment
exports.createEnrollment = async (req, res, next) => {
  try {
    const { courseId, userId } = req.body;
    
    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    
    // Check if already enrolled
    const existingEnrollment = await CourseEnrollment.findOne({ courseId, userId });
    if (existingEnrollment) {
      return next(new AppError('User is already enrolled in this course', 400));
    }
    
    // Check course capacity
    if (course.maxStudents) {
      const currentEnrollments = await CourseEnrollment.countDocuments({ courseId, status: 'active' });
      if (currentEnrollments >= course.maxStudents) {
        return next(new AppError('Course is at maximum capacity', 400));
      }
    }
    
    const enrollment = new CourseEnrollment({
      courseId,
      userId,
      status: 'pending', // Default to pending for approval
      enrolledAt: new Date()
    });
    
    await enrollment.save();
    
    // Create enrollment activity
    await activityController.createActivity(
      userId,
      'course_enrolled',
      `Enrolled in course: ${course.title}`,
      { courseId: courseId, courseTitle: course.title }
    );
    
    // Populate the enrollment data
    await enrollment.populate('courseId', 'title code');
    await enrollment.populate('userId', 'firstName lastName email');
    
    res.status(201).json({
      status: 'success',
      data: enrollment
    });
  } catch (error) {
    next(error);
  }
};

// Update enrollment status
exports.updateEnrollmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, grade, progress } = req.body;
    
    const updateData = {};
    if (status) updateData.status = status;
    if (grade !== undefined) updateData.grade = grade;
    if (progress !== undefined) updateData.progress = progress;
    
    const enrollment = await CourseEnrollment.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('courseId', 'title code')
     .populate('userId', 'firstName lastName email');
    
    if (!enrollment) {
      return next(new AppError('Enrollment not found', 404));
    }
    
    res.status(200).json({
      status: 'success',
      data: enrollment
    });
  } catch (error) {
    next(error);
  }
};

// Delete enrollment
exports.deleteEnrollment = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const enrollment = await CourseEnrollment.findByIdAndDelete(id);
    
    if (!enrollment) {
      return next(new AppError('Enrollment not found', 404));
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Enrollment deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
