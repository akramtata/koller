const Course = require('../models/Course');
const User = require('../models/User');
const Department = require('../models/Department');
const CourseEnrollment = require('../models/CourseEnrollment');
const { AppError } = require('../middleware/errorHandler');

// Get all courses with optional filtering
exports.getAllCourses = async (req, res, next) => {
  try {
    const { instructorId, departmentId, semester, academicYear, isActive } = req.query;
    
    let filter = {};
    if (instructorId) filter.instructorId = instructorId;
    if (departmentId) filter.departmentId = departmentId;
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const courses = await Course.find(filter)
      .populate('departmentId', 'name')
      .populate('instructorId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ 
      status: 'success', 
      results: courses.length,
      data: { courses } 
    });
  } catch (error) {
    next(error);
  }
};

// Get a single course by ID
exports.getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id)
      .populate('departmentId', 'name')
      .populate('instructorId', 'firstName lastName email');
    
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    
    res.status(200).json({ status: 'success', data: course });
  } catch (error) {
    next(error);
  }
};

// Create a new course
exports.createCourse = async (req, res, next) => {
  try {
    const { 
      code, 
      title, 
      description, 
      credits, 
      departmentId, 
      instructorId, 
      semester, 
      academicYear, 
      isActive, 
      maxStudents, 
      prerequisites, 
      syllabus 
    } = req.body;

    // Validate required fields
    if (!code || !title || !description || !credits || !departmentId || !instructorId || !semester || !academicYear) {
      return next(new AppError('Missing required fields', 400));
    }

    // Check if course code already exists
    const existingCourse = await Course.findOne({ code, academicYear, semester });
    if (existingCourse) {
      return next(new AppError('Course with this code already exists for the specified semester and year', 400));
    }

    // Validate department exists
    const department = await Department.findById(departmentId);
    if (!department) {
      return next(new AppError('Department not found', 404));
    }

    // Validate instructor exists
    const instructor = await User.findById(instructorId);
    if (!instructor || instructor.role !== 'instructor') {
      return next(new AppError('Invalid instructor', 400));
    }

    const course = await Course.create({
      code,
      title,
      description,
      credits,
      departmentId,
      instructorId,
      semester,
      academicYear,
      isActive: isActive !== undefined ? isActive : true,
      maxStudents: maxStudents || 50,
      prerequisites: prerequisites || '',
      syllabus: syllabus || ''
    });

    const populatedCourse = await Course.findById(course._id)
      .populate('departmentId', 'name')
      .populate('instructorId', 'firstName lastName email');

    res.status(201).json({ 
      status: 'success', 
      data: populatedCourse 
    });
  } catch (error) {
    next(error);
  }
};

// Update a course
exports.updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Check if course exists
    const existingCourse = await Course.findById(id);
    if (!existingCourse) {
      return next(new AppError('Course not found', 404));
    }

    // If updating code, check for duplicates
    if (updateData.code && updateData.code !== existingCourse.code) {
      const duplicateCourse = await Course.findOne({ 
        code: updateData.code, 
        academicYear: updateData.academicYear || existingCourse.academicYear,
        semester: updateData.semester || existingCourse.semester,
        _id: { $ne: id }
      });
      if (duplicateCourse) {
        return next(new AppError('Course with this code already exists for the specified semester and year', 400));
      }
    }

    // Validate department if updating
    if (updateData.departmentId) {
      const department = await Department.findById(updateData.departmentId);
      if (!department) {
        return next(new AppError('Department not found', 404));
      }
    }

    // Validate instructor if updating
    if (updateData.instructorId) {
      const instructor = await User.findById(updateData.instructorId);
      if (!instructor || instructor.role !== 'instructor') {
        return next(new AppError('Invalid instructor', 400));
      }
    }

    const course = await Course.findByIdAndUpdate(
      id, 
      updateData, 
      { new: true, runValidators: true }
    ).populate('departmentId', 'name').populate('instructorId', 'firstName lastName email');

    res.status(200).json({ 
      status: 'success', 
      data: course 
    });
  } catch (error) {
    next(error);
  }
};

// Delete a course
exports.deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Check if course exists
    const course = await Course.findById(id);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    // Check if there are enrollments
    const enrollments = await CourseEnrollment.find({ courseId: id });
    if (enrollments.length > 0) {
      return next(new AppError('Cannot delete course with existing enrollments', 400));
    }

    await Course.findByIdAndDelete(id);
    
    res.status(204).json({ 
      status: 'success', 
      data: null 
    });
  } catch (error) {
    next(error);
  }
};

// Enroll a user in a course
exports.enrollUser = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { userId } = req.body;

    // Validate course exists and is active
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }
    if (!course.isActive) {
      return next(new AppError('Course is not active', 400));
    }

    // Check if user is already enrolled
    const existingEnrollment = await CourseEnrollment.findOne({ courseId, userId });
    if (existingEnrollment) {
      return next(new AppError('User is already enrolled in this course', 400));
    }

    // Check course capacity
    const currentEnrollments = await CourseEnrollment.countDocuments({ courseId });
    if (course.maxStudents && currentEnrollments >= course.maxStudents) {
      return next(new AppError('Course is at maximum capacity', 400));
    }

    const enrollment = await CourseEnrollment.create({ courseId, userId });
    
    const populatedEnrollment = await CourseEnrollment.findById(enrollment._id)
      .populate('userId', 'firstName lastName email')
      .populate('courseId', 'title code');

    res.status(201).json({ 
      status: 'success', 
      data: populatedEnrollment 
    });
  } catch (error) {
    next(error);
  }
};

// Get enrollments for a course
exports.getCourseEnrollments = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    
    // Validate course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    const enrollments = await CourseEnrollment.find({ courseId })
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ 
      status: 'success', 
      results: enrollments.length,
      data: enrollments 
    });
  } catch (error) {
    next(error);
  }
};

// Get courses by department
exports.getCoursesByDepartment = async (req, res, next) => {
  try {
    const { departmentId } = req.params;
    const { semester, academicYear, isActive } = req.query;

    let filter = { departmentId };
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const courses = await Course.find(filter)
      .populate('instructorId', 'firstName lastName email')
      .sort({ title: 1 });

    res.status(200).json({ 
      status: 'success', 
      results: courses.length,
      data: { courses } 
    });
  } catch (error) {
    next(error);
  }
};

// Get instructor's courses
exports.getInstructorCourses = async (req, res, next) => {
  try {
    const { instructorId } = req.params;
    const { semester, academicYear, isActive } = req.query;

    let filter = { instructorId };
    if (semester) filter.semester = semester;
    if (academicYear) filter.academicYear = academicYear;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const courses = await Course.find(filter)
      .populate('departmentId', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({ 
      status: 'success', 
      results: courses.length,
      data: { courses } 
    });
  } catch (error) {
    next(error);
  }
};

// Get course by ID (alias for getCourseById)
exports.getCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id).populate('departmentId', 'name').populate('instructorId', 'firstName lastName email');
    if (!course) return next(new AppError('Course not found', 404));
    res.status(200).json({ status: 'success', data: course });
  } catch (error) {
    next(error);
  }
};

// Get course statistics
exports.getCourseStats = async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await Course.findById(id);
    if (!course) return next(new AppError('Course not found', 404));

    const enrollments = await CourseEnrollment.find({ courseId: id });
    const totalStudents = enrollments.length;

    // Get assignments count
    const Assignment = require('../models/Assignment');
    const assignments = await Assignment.find({ courseId: id });
    const totalAssignments = assignments.length;

    // Get exams count
    const Exam = require('../models/Exam');
    const exams = await Exam.find({ courseId: id });
    const totalExams = exams.length;

    const stats = {
      totalStudents,
      totalAssignments,
      totalExams,
      courseCode: course.code,
      courseTitle: course.title
    };

    res.status(200).json({ status: 'success', data: stats });
  } catch (error) {
    next(error);
  }
};

// Enroll a student in a course
exports.enrollStudent = async (req, res, next) => {
  try {
    const { courseId, studentId } = req.body;
    const enrollment = await CourseEnrollment.create({ courseId, userId: studentId });
    res.status(201).json({ status: 'success', data: enrollment });
  } catch (error) {
    next(error);
  }
};

// Update enrollment status
exports.updateEnrollment = async (req, res, next) => {
  try {
    const { enrollmentId } = req.params;
    const { status } = req.body;
    const enrollment = await CourseEnrollment.findByIdAndUpdate(enrollmentId, { status }, { new: true });
    if (!enrollment) return next(new AppError('Enrollment not found', 404));
    res.status(200).json({ status: 'success', data: enrollment });
  } catch (error) {
    next(error);
  }
}; 