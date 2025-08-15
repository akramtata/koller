const Exam = require('../models/Exam');
const Question = require('../models/Question');
const ExamSubmission = require('../models/ExamSubmission');
const Course = require('../models/Course');
const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

// Get all exams for a course
exports.getExamsByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const exams = await Exam.find({ courseId }).populate('instructorId', 'firstName lastName email');
    res.status(200).json({ status: 'success', data: exams });
  } catch (error) {
    next(error);
  }
};

// Get exams for a course (alias for getExamsByCourse)
exports.getCourseExams = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const exams = await Exam.find({ courseId })
      .populate('instructorId', 'firstName lastName email')
      .sort('startTime');
    res.status(200).json({ status: 'success', data: exams });
  } catch (error) {
    next(error);
  }
};

// Get a single exam by ID
exports.getExamById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await Exam.findById(id)
      .populate('courseId', 'title')
      .populate('instructorId', 'firstName lastName email');
    if (!exam) return next(new AppError('Exam not found', 404));
    res.status(200).json({ status: 'success', data: exam });
  } catch (error) {
    next(error);
  }
};

// Get exam (alias for getExamById)
exports.getExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await Exam.findById(id)
      .populate('courseId', 'title code')
      .populate('instructorId', 'firstName lastName email');
    if (!exam) return next(new AppError('Exam not found', 404));
    res.status(200).json({ status: 'success', data: exam });
  } catch (error) {
    next(error);
  }
};

// Create a new exam
exports.createExam = async (req, res, next) => {
  try {
    const { title, description, type, startTime, endTime, duration, totalMarks, passingMarks, instructions, settings, courseId, instructorId } = req.body;
    const exam = await Exam.create({
      title,
      description,
      type,
      startTime,
      endTime,
      duration,
      totalMarks,
      passingMarks,
      instructions,
      settings,
      courseId,
      instructorId: instructorId || req.user.id
    });
    res.status(201).json({ status: 'success', data: exam });
  } catch (error) {
    next(error);
  }
};

// Update an exam
exports.updateExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const exam = await Exam.findByIdAndUpdate(id, updateData, { new: true });
    if (!exam) return next(new AppError('Exam not found', 404));
    res.status(200).json({ status: 'success', data: exam });
  } catch (error) {
    next(error);
  }
};

// Delete an exam
exports.deleteExam = async (req, res, next) => {
  try {
    const { id } = req.params;
    const exam = await Exam.findByIdAndDelete(id);
    if (!exam) return next(new AppError('Exam not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Get questions for an exam
exports.getQuestionsByExam = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const questions = await Question.find({ examId });
    res.status(200).json({ status: 'success', data: questions });
  } catch (error) {
    next(error);
  }
};

// Add a question to an exam
exports.addQuestion = async (req, res, next) => {
  try {
    const { examId, questionText, type, marks, options, correctAnswer, explanation, difficulty, category, tags, settings } = req.body;
    const question = await Question.create({
      examId,
      questionText,
      type,
      marks,
      options,
      correctAnswer,
      explanation,
      difficulty,
      category,
      tags,
      settings
    });
    res.status(201).json({ status: 'success', data: question });
  } catch (error) {
    next(error);
  }
};

// Update a question
exports.updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    const question = await Question.findByIdAndUpdate(id, updateData, { new: true });
    if (!question) return next(new AppError('Question not found', 404));
    res.status(200).json({ status: 'success', data: question });
  } catch (error) {
    next(error);
  }
};

// Delete a question
exports.deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await Question.findByIdAndDelete(id);
    if (!question) return next(new AppError('Question not found', 404));
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};

// Start an exam
exports.startExam = async (req, res, next) => {
  try {
    const { examId } = req.params;
    const exam = await Exam.findById(examId);

    if (!exam) {
      return next(new AppError('No exam found with that ID', 404));
    }

    // Check if exam is available
    const now = new Date();
    if (now < exam.startTime || now > exam.endTime) {
      return next(new AppError('Exam is not available at this time', 400));
    }

    // Check if student has already started the exam
    const existingSubmission = await ExamSubmission.findOne({
      examId,
      studentId: req.user.id,
      status: 'in_progress'
    });

    if (existingSubmission) {
      return next(new AppError('You have already started this exam', 400));
    }

    // Check attempt limit
    const attemptCount = await ExamSubmission.countDocuments({
      examId,
      studentId: req.user.id
    });

    const maxAttempts = exam.settings?.maxAttempts || 1;
    if (attemptCount >= maxAttempts) {
      return next(new AppError('You have reached the maximum number of attempts', 400));
    }

    // Create new submission
    const submission = await ExamSubmission.create({
      examId,
      studentId: req.user.id,
      startTime: now,
      status: 'in_progress',
      attemptNumber: attemptCount + 1,
      ipAddress: req.ip,
      browserInfo: {
        userAgent: req.headers['user-agent'],
        platform: req.headers['sec-ch-ua-platform']
      }
    });

    res.status(201).json({
      status: 'success',
      data: { submission }
    });
  } catch (error) {
    next(error);
  }
};

// Submit exam answers
exports.submitExam = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { answers } = req.body;

    const submission = await ExamSubmission.findById(submissionId)
      .populate({
        path: 'examId',
        populate: {
          path: 'questions',
          model: 'Question'
        }
      });

    if (!submission) {
      return next(new AppError('No submission found with that ID', 404));
    }

    // Check if submission belongs to the user
    if (submission.studentId.toString() !== req.user.id) {
      return next(new AppError('You are not authorized to submit this exam', 403));
    }

    // Check if submission is still in progress
    if (submission.status !== 'in_progress') {
      return next(new AppError('This submission has already been submitted', 400));
    }

    // Calculate marks
    let totalMarks = 0;
    let obtainedMarks = 0;

    for (const answer of answers) {
      const question = submission.examId.questions.find(q => q._id.toString() === answer.questionId);
      if (!question) continue;

      let marks = 0;
      if (question.type === 'multiple_choice' || question.type === 'single_choice' || question.type === 'true_false') {
        if (JSON.stringify(answer.answer) === JSON.stringify(question.correctAnswer)) {
          marks = question.marks;
        }
      } else if (question.type === 'matching') {
        const correctMatches = question.correctAnswer.filter((match, index) => 
          match === answer.answer[index]
        ).length;
        marks = (correctMatches / question.correctAnswer.length) * question.marks;
      }

      obtainedMarks += marks;
      totalMarks += question.marks;
    }

    // Check if submission is late
    const now = new Date();
    const isLate = now > submission.examId.endTime;
    let latePenalty = 0;

    if (isLate && submission.examId.settings?.allowLateSubmission) {
      latePenalty = (obtainedMarks * (submission.examId.settings.latePenalty || 0)) / 100;
      obtainedMarks -= latePenalty;
    }

    // Update submission
    const updatedSubmission = await ExamSubmission.findByIdAndUpdate(
      submissionId,
      {
        endTime: now,
        status: isLate ? 'late' : 'submitted',
        totalMarks,
        obtainedMarks,
        answers,
        isLate,
        latePenalty
      },
      { new: true }
    );

    res.status(200).json({
      status: 'success',
      data: { submission: updatedSubmission }
    });
  } catch (error) {
    next(error);
  }
};

// Grade an exam submission
exports.gradeSubmission = async (req, res, next) => {
  try {
    const { submissionId } = req.params;
    const { marks, feedback } = req.body;

    const submission = await ExamSubmission.findById(submissionId);
    if (!submission) {
      return next(new AppError('No submission found with that ID', 404));
    }

    // Check if submission is ready for grading
    if (submission.status !== 'submitted' && submission.status !== 'late') {
      return next(new AppError('This submission is not ready for grading', 400));
    }

    // Calculate grade
    const percentage = (marks / submission.totalMarks) * 100;
    let grade;

    if (percentage >= 90) grade = 'A';
    else if (percentage >= 80) grade = 'B';
    else if (percentage >= 70) grade = 'C';
    else if (percentage >= 60) grade = 'D';
    else grade = 'F';

    // Update submission
    const updatedSubmission = await ExamSubmission.findByIdAndUpdate(
      submissionId,
      {
        obtainedMarks: marks,
        grade,
        feedback,
        status: 'graded',
        gradedBy: req.user.id,
        gradedAt: new Date()
      },
      { new: true }
    );

    res.status(200).json({
      status: 'success',
      data: { submission: updatedSubmission }
    });
  } catch (error) {
    next(error);
  }
};

// Get exam statistics 
exports.getExamStats = async (req, res, next) => {
  try {
    const { examId } = req.params;

    const stats = await ExamSubmission.aggregate([
      { $match: { examId: examId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          averageMarks: { $avg: '$obtainedMarks' },
          highestMarks: { $max: '$obtainedMarks' },
          lowestMarks: { $min: '$obtainedMarks' }
        }
      }
    ]);

    const gradeDistribution = await ExamSubmission.aggregate([
      { $match: { examId: examId, status: 'graded' } },
      {
        $group: {
          _id: '$grade',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        stats,
        gradeDistribution
      }
    });
  } catch (error) {
    next(error);
  }
}; 