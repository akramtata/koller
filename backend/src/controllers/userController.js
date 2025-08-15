const User = require('../models/User');
const Course = require('../models/Course');
const Department = require('../models/Department');
const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const CourseEnrollment = require('../models/CourseEnrollment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const ExamSubmission = require('../models/ExamSubmission');
const { AppError } = require('../middleware/errorHandler');

// Get all users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json({ status: 'success', data: users });
  } catch (error) {
    next(error);
  }
};

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

// Update user
exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password');
    if (!user) return next(new AppError('User not found', 404));
    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    next(error);
  }
};

// Delete user
exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) return next(new AppError('User not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Get student courses
exports.getStudentCourses = async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const enrollments = await CourseEnrollment.find({ userId: studentId })
      .populate('courseId')
      .populate('courseId.instructorId', 'firstName lastName email')
      .populate('courseId.departmentId', 'name code');
    
    const courses = enrollments.map(enrollment => enrollment.courseId);
    res.status(200).json({ status: 'success', data: { courses } });
  } catch (error) {
    next(error);
  }
};

// Get student assignments
exports.getStudentAssignments = async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const enrollments = await CourseEnrollment.find({ userId: studentId });
    const courseIds = enrollments.map(e => e.courseId);
    
    const assignments = await Assignment.find({ courseId: { $in: courseIds } })
      .populate('courseId', 'title code')
      .sort('dueDate');
    
    res.status(200).json({ status: 'success', data: { assignments } });
  } catch (error) {
    next(error);
  }
};

// Get student exams
exports.getStudentExams = async (req, res, next) => {
  try {
    const studentId = req.params.id;
    const enrollments = await CourseEnrollment.find({ userId: studentId });
    const courseIds = enrollments.map(e => e.courseId);
    
    const exams = await Exam.find({ courseId: { $in: courseIds } })
      .populate('courseId', 'title code')
      .sort('date');
    
    res.status(200).json({ status: 'success', data: { exams } });
  } catch (error) {
    next(error);
  }
};

// Get user statistics
exports.getUserStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return next(new AppError('User not found', 404));

    let stats = {
      totalCourses: 0,
      totalAssignments: 0,
      totalExams: 0,
      completedAssignments: 0,
      completedExams: 0
    };

    if (user.role === 'student') {
      // Get course enrollments
      const enrollments = await CourseEnrollment.find({ userId: id });
      stats.totalCourses = enrollments.length;

      // Get assignments
      const courseIds = enrollments.map(e => e.courseId);
      const assignments = await Assignment.find({ courseId: { $in: courseIds } });
      stats.totalAssignments = assignments.length;

      // Get exams
      const exams = await Exam.find({ courseId: { $in: courseIds } });
      stats.totalExams = exams.length;

      // Get completed assignments (assuming there's a submission model)
      const completedAssignments = await AssignmentSubmission.find({ 
        userId: id, 
        status: 'completed' 
      });
      stats.completedAssignments = completedAssignments.length;

      // Get completed exams (assuming there's a submission model)
      const completedExams = await ExamSubmission.find({ 
        userId: id, 
        status: 'completed' 
      });
      stats.completedExams = completedExams.length;
    }

    res.status(200).json({ status: 'success', data: stats });
  } catch (error) {
    next(error);
  }
}; 