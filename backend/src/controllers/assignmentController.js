const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Course = require('../models/Course');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

// Get all assignments with filtering
exports.getAllAssignments = async (req, res, next) => {
  try {
    const { courseIds, upcoming, isActive, instructorId, page = 1, limit = 10 } = req.query;
    
    let filter = {};
    
    // Filter by course IDs (comma-separated)
    if (courseIds) {
      const courseIdArray = courseIds.split(',').map(id => id.trim());
      filter.courseId = { $in: courseIdArray };
    }
    
    // Filter by upcoming assignments
    if (upcoming === 'true') {
      const now = new Date();
      filter.dueDate = { $gt: now };
    }
    
    // Filter by active status
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    // Filter by instructor
    if (instructorId) {
      filter.instructorId = instructorId;
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const assignments = await Assignment.find(filter)
      .populate('courseId', 'title code')
      .populate('instructorId', 'firstName lastName email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ dueDate: 1 });
    
    const total = await Assignment.countDocuments(filter);
    
    res.status(200).json({ 
      status: 'success', 
      data: {
        assignments,
        total,
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get all assignments for a course
exports.getAssignmentsByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const assignments = await Assignment.find({ courseId }).populate('instructorId', 'firstName lastName email');
    res.status(200).json({ status: 'success', data: assignments });
  } catch (error) {
    next(error);
  }
};

// Get a single assignment by ID
exports.getAssignmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id).populate('instructorId', 'firstName lastName email');
    if (!assignment) return next(new AppError('Assignment not found', 404));
    res.status(200).json({ status: 'success', data: assignment });
  } catch (error) {
    next(error);
  }
};

// Get a specific assignment (alias for getAssignmentById)
exports.getAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findById(id).populate('courseId', 'title code').populate('instructorId', 'firstName lastName email');
    if (!assignment) return next(new AppError('Assignment not found', 404));
    res.status(200).json({ status: 'success', data: assignment });
  } catch (error) {
    next(error);
  }
};

// Create a new assignment
exports.createAssignment = async (req, res, next) => {
  try {
    const { title, description, dueDate, totalPoints, courseId, instructorId, isActive, attachmentUrl, attachmentName, attachmentSize, attachmentType } = req.body;
    const assignment = await Assignment.create({
      title,
      description,
      dueDate,
      totalPoints,
      courseId,
      instructorId,
      isActive,
      attachmentUrl,
      attachmentName,
      attachmentSize,
      attachmentType
    });
    res.status(201).json({ status: 'success', data: assignment });
  } catch (error) {
    next(error);
  }
};

// Update an assignment
exports.updateAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const assignment = await Assignment.findByIdAndUpdate(id, updateData, { new: true });
    if (!assignment) return next(new AppError('Assignment not found', 404));
    res.status(200).json({ status: 'success', data: assignment });
  } catch (error) {
    next(error);
  }
};

// Delete an assignment
exports.deleteAssignment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assignment = await Assignment.findByIdAndDelete(id);
    if (!assignment) return next(new AppError('Assignment not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Get submissions for an assignment
exports.getSubmissionsByAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const submissions = await AssignmentSubmission.find({ assignmentId }).populate('studentId', 'firstName lastName email');
    res.status(200).json({ status: 'success', data: submissions });
  } catch (error) {
    next(error);
  }
};

// Submit an assignment
exports.submitAssignment = async (req, res, next) => {
  try {
    const { id } = req.params; // Changed from assignmentId to id
    const { content, attachments } = req.body; // Changed to match route validation
    const submission = await AssignmentSubmission.create({
      assignmentId: id,
      studentId: req.user.id, // Use authenticated user's ID
      submissionText: content,
      attachments: attachments || []
    });
    res.status(201).json({ status: 'success', data: submission });
  } catch (error) {
    next(error);
  }
};

// Grade a submission
exports.gradeSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { points, feedback } = req.body; // Changed to match route validation
    const submission = await AssignmentSubmission.findByIdAndUpdate(
      submissionId,
      { 
        grade: points, 
        feedback, 
        gradedBy: req.user.id, 
        gradedAt: new Date(), 
        status: 'graded' 
      },
      { new: true }
    );
    if (!submission) return next(new AppError('Submission not found', 404));
    res.status(200).json({ status: 'success', data: submission });
  } catch (error) {
    next(error);
  }
}; 