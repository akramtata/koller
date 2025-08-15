const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Exam routes
router.post(
  '/',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    courseId: 'required|string',
    title: 'required|string|min:3|max:200',
    description: 'string',
    type: 'required|enum:quiz,midterm,final,assignment',
    startTime: 'required|date',
    endTime: 'required|date',
    duration: 'required|integer|min:1',
    totalMarks: 'required|integer|min:1',
    passingMarks: 'required|integer|min:0',
    instructions: 'string',
    settings: 'object'
  }),
  examController.createExam
);

router.get(
  '/courses/:courseId',
  protect,
  examController.getCourseExams
);

router.get(
  '/:id',
  protect,
  examController.getExam
);

// Question routes
router.post(
  '/questions',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    examId: 'required|string',
    questionText: 'required|string',
    type: 'required|enum:multiple_choice,single_choice,true_false,short_answer,long_answer,matching,fill_blank,file_upload',
    marks: 'required|integer|min:1',
    options: 'array',
    correctAnswer: 'required',
    explanation: 'string',
    difficulty: 'enum:easy,medium,hard',
    category: 'string',
    tags: 'array',
    settings: 'object'
  }),
  examController.addQuestion
);

router.patch(
  '/questions/:id',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    questionText: 'string',
    type: 'enum:multiple_choice,single_choice,true_false,short_answer,long_answer,matching,fill_blank,file_upload',
    marks: 'integer|min:1',
    options: 'array',
    correctAnswer: 'required',
    explanation: 'string',
    difficulty: 'enum:easy,medium,hard',
    category: 'string',
    tags: 'array',
    settings: 'object'
  }),
  examController.updateQuestion
);

router.delete(
  '/questions/:id',
  protect,
  restrictTo('instructor', 'admin'),
  examController.deleteQuestion
);

// Exam submission routes
router.post(
  '/:examId/start',
  protect,
  restrictTo('student'),
  examController.startExam
);

router.post(
  '/submissions/:submissionId/submit',
  protect,
  restrictTo('student'),
  validate({
    answers: 'required|array'
  }),
  examController.submitExam
);

router.post(
  '/submissions/:submissionId/grade',
  protect,
  restrictTo('instructor', 'admin'),
  validate({
    marks: 'required|integer|min:0',
    feedback: 'string'
  }),
  examController.gradeSubmission
);

// Statistics route
router.get(
  '/:examId/stats',
  protect,
  restrictTo('instructor', 'admin'),
  examController.getExamStats
);

module.exports = router; 