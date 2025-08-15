const User = require('../models/User');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Exam = require('../models/Exam');
const ExamSubmission = require('../models/ExamSubmission');
const CourseEnrollment = require('../models/CourseEnrollment');
const Resource = require('../models/Resource');
const Notice = require('../models/Notice');
const ForumTopic = require('../models/ForumTopic');
const ForumPost = require('../models/ForumPost');
const { AppError } = require('../middleware/errorHandler');

// Get overall system statistics
exports.getSystemStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCourses,
      totalAssignments,
      totalExams,
      totalResources,
      totalNotices,
      totalTopics,
      totalPosts
    ] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Assignment.countDocuments(),
      Exam.countDocuments(),
      Resource.countDocuments(),
      Notice.countDocuments(),
      ForumTopic.countDocuments(),
      ForumPost.countDocuments()
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        totalUsers,
        totalCourses,
        totalAssignments,
        totalExams,
        totalResources,
        totalNotices,
        totalTopics,
        totalPosts
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get user statistics
exports.getUserStats = async (req, res, next) => {
  try {
    const userStats = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    const activeUsers = await User.countDocuments({ isActive: true });
    const inactiveUsers = await User.countDocuments({ isActive: false });

    res.status(200).json({
      status: 'success',
      data: {
        roleDistribution: userStats,
        activeUsers,
        inactiveUsers
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get course statistics
exports.getCourseStats = async (req, res, next) => {
  try {
    const courseStats = await Course.aggregate([
      {
        $group: {
          _id: '$semester',
          count: { $sum: 1 }
        }
      }
    ]);

    const activeCourses = await Course.countDocuments({ isActive: true });
    const inactiveCourses = await Course.countDocuments({ isActive: false });

    const enrollmentStats = await CourseEnrollment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        semesterDistribution: courseStats,
        activeCourses,
        inactiveCourses,
        enrollmentStats
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get assignment statistics
exports.getAssignmentStats = async (req, res, next) => {
  try {
    const { courseId } = req.query;
    const filter = courseId ? { courseId } : {};

    const assignmentStats = await Assignment.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$isActive',
          count: { $sum: 1 }
        }
      }
    ]);

    const submissionStats = await AssignmentSubmission.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const gradeStats = await AssignmentSubmission.aggregate([
      { $match: { ...filter, grade: { $exists: true } } },
      {
        $group: {
          _id: null,
          averageGrade: { $avg: '$grade' },
          minGrade: { $min: '$grade' },
          maxGrade: { $max: '$grade' }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        assignmentStats,
        submissionStats,
        gradeStats: gradeStats[0] || {}
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get exam statistics
exports.getExamStats = async (req, res, next) => {
  try {
    const { courseId } = req.query;
    const filter = courseId ? { courseId } : {};

    const examStats = await Exam.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$isActive',
          count: { $sum: 1 }
        }
      }
    ]);

    const submissionStats = await ExamSubmission.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const gradeStats = await ExamSubmission.aggregate([
      { $match: { ...filter, grade: { $exists: true } } },
      {
        $group: {
          _id: null,
          averageGrade: { $avg: '$grade' },
          minGrade: { $min: '$grade' },
          maxGrade: { $max: '$grade' }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        examStats,
        submissionStats,
        gradeStats: gradeStats[0] || {}
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get resource statistics
exports.getResourceStats = async (req, res, next) => {
  try {
    const { courseId } = req.query;
    const filter = courseId ? { courseId } : {};

    const resourceStats = await Resource.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 }
        }
      }
    ]);

    const publicResources = await Resource.countDocuments({ ...filter, isPublic: true });
    const privateResources = await Resource.countDocuments({ ...filter, isPublic: false });

    res.status(200).json({
      status: 'success',
      data: {
        resourceStats,
        publicResources,
        privateResources
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get forum statistics
exports.getForumStats = async (req, res, next) => {
  try {
    const { courseId } = req.query;
    const filter = courseId ? { courseId } : {};

    const topicStats = await ForumTopic.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const pinnedTopics = await ForumTopic.countDocuments({ ...filter, isPinned: true });
    const lockedTopics = await ForumTopic.countDocuments({ ...filter, isLocked: true });

    const postStats = await ForumPost.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          editedPosts: { $sum: { $cond: ['$isEdited', 1, 0] } }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        topicStats,
        pinnedTopics,
        lockedTopics,
        postStats: postStats[0] || {}
      }
    });
  } catch (error) {
    next(error);
  }
}; 