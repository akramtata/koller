const express = require('express');
const courseController = require('../controllers/courseController');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');

const router = express.Router();

// Protect all routes
router.use(protect);

// Public routes (for authenticated users)
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);
router.get('/department/:departmentId', courseController.getCoursesByDepartment);
router.get('/instructor/:instructorId', courseController.getInstructorCourses);

// Instructor routes
router.use(restrictTo('instructor', 'admin', 'department_head'));
router.post('/', 
  validate({
    code: 'required|string',
    title: 'required|string',
    description: 'required|string',
    credits: 'required|integer|min:1|max:10',
    departmentId: 'required|string',
    instructorId: 'required|string',
    semester: 'required|enum:Fall,Spring,Summer',
    academicYear: 'required|string',
    maxStudents: 'integer|min:1|max:200',
    isActive: 'boolean'
  }),
  courseController.createCourse
);

router.put('/:id', 
  validate({
    code: 'string',
    title: 'string',
    description: 'string',
    credits: 'integer|min:1|max:10',
    departmentId: 'string',
    semester: 'enum:Fall,Spring,Summer',
    academicYear: 'string',
    maxStudents: 'integer|min:1|max:200',
    isActive: 'boolean'
  }),
  courseController.updateCourse
);

router.delete('/:id', courseController.deleteCourse);

// Enrollment routes
router.post('/:courseId/enroll',
  validate({
    userId: 'required|string'
  }),
  courseController.enrollUser
);

router.get('/:courseId/enrollments', courseController.getCourseEnrollments);

module.exports = router; 