const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

// Protect all routes
router.use(protect);

// Get all assignments
router.get('/', assignmentController.getAllAssignments);

// Get a specific assignment
router.get('/:id', assignmentController.getAssignment);

// Create a new assignment (instructors and admins only)
router.post('/',
  restrictTo('instructor', 'admin'),
  validate({
    courseId: 'required|string',
    title: 'required|string|min:3|max:200',
    description: 'required|string',
    dueDate: 'required|date',
    totalPoints: 'required|integer|min:1',
    type: 'required|enum:individual,group',
    status: 'required|enum:draft,published,archived',
    attachments: 'array'
  }),
  assignmentController.createAssignment
);

// Update an assignment (instructors and admins only)
router.patch('/:id',
  restrictTo('instructor', 'admin'),
  validate({
    title: 'string|min:3|max:200',
    description: 'string',
    dueDate: 'date',
    totalPoints: 'integer|min:1',
    type: 'enum:individual,group',
    status: 'enum:draft,published,archived',
    attachments: 'array'
  }),
  assignmentController.updateAssignment
);

// Delete an assignment (instructors and admins only)
router.delete('/:id',
  restrictTo('instructor', 'admin'),
  assignmentController.deleteAssignment
);

// Submit an assignment (students only)
router.post('/:id/submit',
  restrictTo('student'),
  validate({
    content: 'required|string',
    attachments: 'array'
  }),
  assignmentController.submitAssignment
);

// Grade an assignment submission (instructors and admins only)
router.post('/:id/submissions/:submissionId/grade',
  restrictTo('instructor', 'admin'),
  validate({
    points: 'required|integer|min:0',
    feedback: 'string'
  }),
  assignmentController.gradeSubmission
);

module.exports = router; 