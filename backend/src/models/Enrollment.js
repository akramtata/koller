const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required'],
    validate: {
      validator: function(v) {
        return this.model('User').findById(v).then(user => user && user.role === 'student');
      },
      message: 'Enrollment must be for a student'
    }
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Instructor is required'],
    validate: {
      validator: function(v) {
        return this.model('User').findById(v).then(user => user && user.role === 'instructor');
      },
      message: 'Instructor must have instructor role'
    }
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed', 'dropped', 'suspended', 'failed'],
    default: 'pending'
  },
  enrollmentDate: {
    type: Date,
    required: [true, 'Enrollment date is required'],
    default: Date.now
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  completionDate: {
    type: Date
  },
  lastAccessDate: {
    type: Date,
    default: Date.now
  },
  progress: {
    overall: {
      type: Number,
      default: 0,
      min: [0, 'Progress cannot be negative'],
      max: [100, 'Progress cannot exceed 100']
    },
    modules: [{
      moduleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Module'
      },
      name: String,
      progress: {
        type: Number,
        default: 0,
        min: [0, 'Module progress cannot be negative'],
        max: [100, 'Module progress cannot exceed 100']
      },
      completedAt: Date
    }],
    assignments: {
      total: {
        type: Number,
        default: 0
      },
      completed: {
        type: Number,
        default: 0
      },
      submitted: {
        type: Number,
        default: 0
      },
      graded: {
        type: Number,
        default: 0
      }
    },
    exams: {
      total: {
        type: Number,
        default: 0
      },
      completed: {
        type: Number,
        default: 0
      },
      passed: {
        type: Number,
        default: 0
      }
    },
    discussions: {
      total: {
        type: Number,
        default: 0
      },
      participated: {
        type: Number,
        default: 0
      }
    }
  },
  grades: {
    overall: {
      type: Number,
      min: [0, 'Overall grade cannot be negative'],
      max: [100, 'Overall grade cannot exceed 100']
    },
    letter: {
      type: String,
      enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', 'I', 'W', 'P', 'NP']
    },
    gpa: {
      type: Number,
      min: [0, 'GPA cannot be negative'],
      max: [4, 'GPA cannot exceed 4.0']
    },
    breakdown: {
      assignments: {
        total: {
          type: Number,
          default: 0
        },
        earned: {
          type: Number,
          default: 0
        },
        percentage: {
          type: Number,
          default: 0,
          min: [0, 'Assignment percentage cannot be negative'],
          max: [100, 'Assignment percentage cannot exceed 100']
        }
      },
      exams: {
        total: {
          type: Number,
          default: 0
        },
        earned: {
          type: Number,
          default: 0
        },
        percentage: {
          type: Number,
          default: 0,
          min: [0, 'Exam percentage cannot be negative'],
          max: [100, 'Exam percentage cannot exceed 100']
        }
      },
      participation: {
        total: {
          type: Number,
          default: 0
        },
        earned: {
          type: Number,
          default: 0
        },
        percentage: {
          type: Number,
          default: 0,
          min: [0, 'Participation percentage cannot be negative'],
          max: [100, 'Participation percentage cannot exceed 100']
        }
      },
      projects: {
        total: {
          type: Number,
          default: 0
        },
        earned: {
          type: Number,
          default: 0
        },
        percentage: {
          type: Number,
          default: 0,
          min: [0, 'Project percentage cannot be negative'],
          max: [100, 'Project percentage cannot exceed 100']
        }
      }
    }
  },
  attendance: {
    totalSessions: {
      type: Number,
      default: 0
    },
    attendedSessions: {
      type: Number,
      default: 0
    },
    attendanceRate: {
      type: Number,
      default: 0,
      min: [0, 'Attendance rate cannot be negative'],
      max: [100, 'Attendance rate cannot exceed 100']
    },
    sessions: [{
      date: {
        type: Date,
        required: true
      },
      status: {
        type: String,
        enum: ['present', 'absent', 'late', 'excused'],
        default: 'present'
      },
      duration: {
        type: Number,
        min: [0, 'Session duration cannot be negative']
      },
      notes: String
    }]
  },
  assignments: [{
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment'
    },
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'submitted', 'graded', 'late', 'overdue'],
      default: 'not-started'
    },
    submittedAt: Date,
    gradedAt: Date,
    score: {
      type: Number,
      min: [0, 'Score cannot be negative']
    },
    maxScore: {
      type: Number,
      min: [0, 'Maximum score cannot be negative']
    },
    percentage: {
      type: Number,
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100']
    },
    feedback: String,
    attachments: [{
      name: String,
      url: String,
      type: String,
      size: Number
    }],
    attempts: {
      type: Number,
      default: 1,
      min: [1, 'Attempts must be at least 1']
    },
    isLate: {
      type: Boolean,
      default: false
    },
    latePenalty: {
      type: Number,
      default: 0,
      min: [0, 'Late penalty cannot be negative']
    }
  }],
  exams: [{
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exam'
    },
    status: {
      type: String,
      enum: ['not-started', 'in-progress', 'completed', 'graded', 'expired'],
      default: 'not-started'
    },
    startedAt: Date,
    completedAt: Date,
    gradedAt: Date,
    score: {
      type: Number,
      min: [0, 'Score cannot be negative']
    },
    maxScore: {
      type: Number,
      min: [0, 'Maximum score cannot be negative']
    },
    percentage: {
      type: Number,
      min: [0, 'Percentage cannot be negative'],
      max: [100, 'Percentage cannot exceed 100']
    },
    timeSpent: {
      type: Number,
      min: [0, 'Time spent cannot be negative']
    },
    maxTime: {
      type: Number,
      min: [0, 'Maximum time cannot be negative']
    },
    attempts: {
      type: Number,
      default: 1,
      min: [1, 'Attempts must be at least 1']
    },
    passed: {
      type: Boolean,
      default: false
    }
  }],
  discussions: [{
    discussion: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Discussion'
    },
    participation: {
      posts: {
        type: Number,
        default: 0
      },
      replies: {
        type: Number,
        default: 0
      },
      lastPost: Date
    },
    grade: {
      type: Number,
      min: [0, 'Discussion grade cannot be negative']
    },
    maxGrade: {
      type: Number,
      min: [0, 'Maximum discussion grade cannot be negative']
    }
  }],
  certificates: [{
    type: {
      type: String,
      enum: ['completion', 'achievement', 'participation', 'excellence'],
      required: true
    },
    issuedAt: {
      type: Date,
      default: Date.now
    },
    expiresAt: Date,
    certificateId: {
      type: String,
      unique: true
    },
    downloadUrl: String,
    isVerified: {
      type: Boolean,
      default: false
    }
  }],
  payments: {
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Payment amount cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD'
    },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending'
    },
    method: {
      type: String,
      enum: ['credit-card', 'debit-card', 'bank-transfer', 'paypal', 'stripe', 'other']
    },
    transactionId: String,
    paidAt: Date,
    refundedAt: Date,
    notes: String
  },
  settings: {
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      push: {
        type: Boolean,
        default: true
      },
      sms: {
        type: Boolean,
        default: false
      }
    },
    privacy: {
      showProgress: {
        type: Boolean,
        default: true
      },
      showGrades: {
        type: Boolean,
        default: true
      },
      showAttendance: {
        type: Boolean,
        default: true
      }
    }
  },
  notes: [{
    content: {
      type: String,
      maxlength: [1000, 'Note content cannot exceed 1000 characters']
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    isPrivate: {
      type: Boolean,
      default: false
    }
  }],
  metadata: {
    enrollmentSource: {
      type: String,
      enum: ['direct', 'invitation', 'registration', 'transfer', 'other']
    },
    referrer: String,
    campaign: String,
    utmSource: String,
    utmMedium: String,
    utmCampaign: String
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for enrollment duration
enrollmentSchema.virtual('duration').get(function() {
  if (!this.startDate) return 0;
  const endDate = this.completionDate || new Date();
  return Math.ceil((endDate - this.startDate) / (1000 * 60 * 60 * 24));
});

// Virtual for enrollment status info
enrollmentSchema.virtual('statusInfo').get(function() {
  if (this.status === 'active') {
    if (this.progress.overall >= 100) return 'ready-for-completion';
    if (this.progress.overall >= 80) return 'near-completion';
    if (this.progress.overall >= 50) return 'halfway';
    if (this.progress.overall >= 25) return 'quarter-complete';
    return 'just-started';
  }
  return this.status;
});

// Virtual for grade point
enrollmentSchema.virtual('gradePoint').get(function() {
  const gradeMap = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'D-': 0.7,
    'F': 0.0, 'I': 0.0, 'W': 0.0, 'P': 4.0, 'NP': 0.0
  };
  return gradeMap[this.grades.letter] || 0;
});

// Indexes for better query performance
enrollmentSchema.index({ student: 1 });
enrollmentSchema.index({ course: 1 });
enrollmentSchema.index({ instructor: 1 });
enrollmentSchema.index({ status: 1 });
enrollmentSchema.index({ enrollmentDate: 1 });
enrollmentSchema.index({ completionDate: 1 });
enrollmentSchema.index({ 'progress.overall': 1 });
enrollmentSchema.index({ 'grades.overall': 1 });
enrollmentSchema.index({ 'payments.status': 1 });

// Compound indexes
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ student: 1, status: 1 });
enrollmentSchema.index({ course: 1, status: 1 });

// Middleware to update progress
enrollmentSchema.pre('save', function(next) {
  // Update overall progress based on modules
  if (this.isModified('progress.modules')) {
    if (this.progress.modules.length > 0) {
      const totalProgress = this.progress.modules.reduce((sum, module) => sum + module.progress, 0);
      this.progress.overall = Math.round(totalProgress / this.progress.modules.length);
    }
  }

  // Update attendance rate
  if (this.isModified('attendance.totalSessions') || this.isModified('attendance.attendedSessions')) {
    if (this.attendance.totalSessions > 0) {
      this.attendance.attendanceRate = Math.round((this.attendance.attendedSessions / this.attendance.totalSessions) * 100);
    }
  }

  // Update assignment progress
  if (this.isModified('assignments')) {
    this.progress.assignments.total = this.assignments.length;
    this.progress.assignments.submitted = this.assignments.filter(a => a.status === 'submitted' || a.status === 'graded').length;
    this.progress.assignments.completed = this.assignments.filter(a => a.status === 'graded').length;
  }

  // Update exam progress
  if (this.isModified('exams')) {
    this.progress.exams.total = this.exams.length;
    this.progress.exams.completed = this.exams.filter(e => e.status === 'completed' || e.status === 'graded').length;
    this.progress.exams.passed = this.exams.filter(e => e.passed).length;
  }

  // Update discussion progress
  if (this.isModified('discussions')) {
    this.progress.discussions.total = this.discussions.length;
    this.progress.discussions.participated = this.discussions.filter(d => d.participation.posts > 0 || d.participation.replies > 0).length;
  }

  next();
});

// Static method to find active enrollments
enrollmentSchema.statics.findActive = function() {
  return this.find({ status: 'active' });
};

// Static method to find completed enrollments
enrollmentSchema.statics.findCompleted = function() {
  return this.find({ status: 'completed' });
};

// Static method to find enrollments by student
enrollmentSchema.statics.findByStudent = function(studentId) {
  return this.find({ student: studentId }).populate('course instructor');
};

// Static method to find enrollments by course
enrollmentSchema.statics.findByCourse = function(courseId) {
  return this.find({ course: courseId }).populate('student instructor');
};

// Static method to find enrollments by instructor
enrollmentSchema.statics.findByInstructor = function(instructorId) {
  return this.find({ instructor: instructorId }).populate('student course');
};

// Instance method to check if enrollment is active
enrollmentSchema.methods.isActive = function() {
  return this.status === 'active';
};

// Instance method to check if enrollment is completed
enrollmentSchema.methods.isCompleted = function() {
  return this.status === 'completed';
};

// Instance method to calculate final grade
enrollmentSchema.methods.calculateFinalGrade = function() {
  const course = this.course;
  if (!course || !course.grading) return 0;

  const assignmentGrade = (this.grades.breakdown.assignments.earned / this.grades.breakdown.assignments.total) * course.grading.assignments;
  const examGrade = (this.grades.breakdown.exams.earned / this.grades.breakdown.exams.total) * course.grading.exams;
  const participationGrade = (this.grades.breakdown.participation.earned / this.grades.breakdown.participation.total) * course.grading.participation;
  const projectGrade = (this.grades.breakdown.projects.earned / this.grades.breakdown.projects.total) * course.grading.projects;

  return Math.round(assignmentGrade + examGrade + participationGrade + projectGrade);
};

// Instance method to check if student can access course
enrollmentSchema.methods.canAccess = function() {
  if (this.status !== 'active') return false;
  
  const now = new Date();
  if (now < this.startDate) return false;
  
  return true;
};

module.exports = mongoose.model('Enrollment', enrollmentSchema);
