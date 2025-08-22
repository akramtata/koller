const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [100, 'Course title cannot exceed 100 characters']
  },
  code: {
    type: String,
    required: [true, 'Course code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    match: [/^[A-Z]{2,4}\d{3,4}$/, 'Course code must be 2-4 letters followed by 3-4 numbers']
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    maxlength: [1000, 'Course description cannot exceed 1000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [200, 'Short description cannot exceed 200 characters']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Course instructor is required'],
    validate: {
      validator: function(v) {
        return this.model('User').findById(v).then(user => user && user.role === 'instructor');
      },
      message: 'Instructor must have instructor role'
    }
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: [true, 'Course department is required']
  },
  category: {
    type: String,
    required: [true, 'Course category is required'],
    enum: ['computer-science', 'mathematics', 'physics', 'chemistry', 'biology', 'engineering', 'business', 'arts', 'humanities', 'social-sciences', 'other']
  },
  level: {
    type: String,
    required: [true, 'Course level is required'],
    enum: ['beginner', 'intermediate', 'advanced', 'expert']
  },
  credits: {
    type: Number,
    required: [true, 'Course credits are required'],
    min: [1, 'Course must have at least 1 credit'],
    max: [6, 'Course cannot exceed 6 credits']
  },
  duration: {
    type: Number,
    required: [true, 'Course duration is required'],
    min: [1, 'Course duration must be at least 1 week'],
    max: [52, 'Course duration cannot exceed 52 weeks']
  },
  maxStudents: {
    type: Number,
    default: 50,
    min: [1, 'Course must allow at least 1 student'],
    max: [500, 'Course cannot exceed 500 students']
  },
  currentStudents: {
    type: Number,
    default: 0,
    min: [0, 'Current students cannot be negative']
  },
  price: {
    type: Number,
    required: [true, 'Course price is required'],
    min: [0, 'Course price cannot be negative']
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
  },
  thumbnail: {
    type: String,
    default: ''
  },
  banner: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'suspended'],
    default: 'draft'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, 'Tag cannot exceed 20 characters']
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  learningObjectives: [{
    type: String,
    maxlength: [200, 'Learning objective cannot exceed 200 characters']
  }],
  syllabus: [{
    week: {
      type: Number,
      required: true,
      min: [1, 'Week number must be at least 1']
    },
    title: {
      type: String,
      required: true,
      maxlength: [100, 'Week title cannot exceed 100 characters']
    },
    description: {
      type: String,
      maxlength: [500, 'Week description cannot exceed 500 characters']
    },
    topics: [{
      type: String,
      maxlength: [100, 'Topic cannot exceed 100 characters']
    }],
    resources: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource'
    }]
  }],
  enrollment: {
    startDate: {
      type: Date,
      required: [true, 'Enrollment start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'Enrollment end date is required'],
      validate: {
        validator: function(v) {
          return v > this.enrollment.startDate;
        },
        message: 'Enrollment end date must be after start date'
      }
    },
    isOpen: {
      type: Boolean,
      default: true
    }
  },
  schedule: {
    startDate: {
      type: Date,
      required: [true, 'Course start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'Course end date is required'],
      validate: {
        validator: function(v) {
          return v > this.schedule.startDate;
        },
        message: 'Course end date must be after start date'
      }
    },
    sessions: [{
      day: {
        type: String,
        enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
      },
      startTime: {
        type: String,
        match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
      },
      endTime: {
        type: String,
        match: [/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Time must be in HH:MM format']
      },
      duration: {
        type: Number,
        min: [15, 'Session duration must be at least 15 minutes'],
        max: [180, 'Session duration cannot exceed 3 hours']
      }
    }]
  },
  grading: {
    assignments: {
      type: Number,
      default: 30,
      min: [0, 'Assignment weight cannot be negative'],
      max: [100, 'Assignment weight cannot exceed 100']
    },
    exams: {
      type: Number,
      default: 40,
      min: [0, 'Exam weight cannot be negative'],
      max: [100, 'Exam weight cannot exceed 100']
    },
    participation: {
      type: Number,
      default: 15,
      min: [0, 'Participation weight cannot be negative'],
      max: [100, 'Participation weight cannot exceed 100']
    },
    projects: {
      type: Number,
      default: 15,
      min: [0, 'Project weight cannot be negative'],
      max: [100, 'Project weight cannot exceed 100']
    }
  },
  requirements: {
    minGrade: {
      type: Number,
      default: 60,
      min: [0, 'Minimum grade cannot be negative'],
      max: [100, 'Minimum grade cannot exceed 100']
    },
    attendance: {
      type: Number,
      default: 75,
      min: [0, 'Attendance requirement cannot be negative'],
      max: [100, 'Attendance requirement cannot exceed 100']
    }
  },
  statistics: {
    totalEnrollments: {
      type: Number,
      default: 0
    },
    totalCompletions: {
      type: Number,
      default: 0
    },
    averageRating: {
      type: Number,
      default: 0,
      min: [0, 'Average rating cannot be negative'],
      max: [5, 'Average rating cannot exceed 5']
    },
    totalRatings: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    }
  },
  settings: {
    allowDiscussion: {
      type: Boolean,
      default: true
    },
    allowFileSharing: {
      type: Boolean,
      default: true
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    autoEnrollment: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for enrollment status
courseSchema.virtual('enrollmentStatus').get(function() {
  const now = new Date();
  if (now < this.enrollment.startDate) return 'not-started';
  if (now > this.enrollment.endDate) return 'closed';
  if (!this.enrollment.isOpen) return 'closed';
  if (this.currentStudents >= this.maxStudents) return 'full';
  return 'open';
});

// Virtual for course status
courseSchema.virtual('courseStatus').get(function() {
  const now = new Date();
  if (now < this.schedule.startDate) return 'upcoming';
  if (now > this.schedule.endDate) return 'completed';
  return 'active';
});

// Virtual for available spots
courseSchema.virtual('availableSpots').get(function() {
  return Math.max(0, this.maxStudents - this.currentStudents);
});

// Virtual for completion rate
courseSchema.virtual('completionRate').get(function() {
  if (this.statistics.totalEnrollments === 0) return 0;
  return (this.statistics.totalCompletions / this.statistics.totalEnrollments) * 100;
});

// Indexes for better query performance
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });
courseSchema.index({ instructor: 1 });
courseSchema.index({ department: 1 });
courseSchema.index({ category: 1 });
courseSchema.index({ status: 1 });
courseSchema.index({ isPublic: 1 });
courseSchema.index({ isFeatured: 1 });
courseSchema.index({ 'enrollment.startDate': 1 });
courseSchema.index({ 'enrollment.endDate': 1 });
courseSchema.index({ 'schedule.startDate': 1 });
courseSchema.index({ 'schedule.endDate': 1 });

// Middleware to update current students count
courseSchema.pre('save', function(next) {
  if (this.isModified('currentStudents')) {
    if (this.currentStudents > this.maxStudents) {
      return next(new Error('Current students cannot exceed maximum students'));
    }
  }
  next();
});

// Static method to find courses by category
courseSchema.statics.findByCategory = function(category) {
  return this.find({ category, status: 'published', isPublic: true });
};

// Static method to find featured courses
courseSchema.statics.findFeatured = function() {
  return this.find({ isFeatured: true, status: 'published', isPublic: true });
};

// Static method to find courses by instructor
courseSchema.statics.findByInstructor = function(instructorId) {
  return this.find({ instructor: instructorId });
};

// Instance method to check if enrollment is open
courseSchema.methods.isEnrollmentOpen = function() {
  const now = new Date();
  return this.enrollment.isOpen && 
         now >= this.enrollment.startDate && 
         now <= this.enrollment.endDate &&
         this.currentStudents < this.maxStudents;
};

// Instance method to check if course is active
courseSchema.methods.isActive = function() {
  const now = new Date();
  return now >= this.schedule.startDate && now <= this.schedule.endDate;
};

module.exports = mongoose.model('Course', courseSchema); 