const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Assignment title is required'],
    trim: true,
    maxlength: [200, 'Assignment title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Assignment description is required'],
    maxlength: [2000, 'Assignment description cannot exceed 2000 characters']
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
  type: {
    type: String,
    required: [true, 'Assignment type is required'],
    enum: ['homework', 'project', 'essay', 'presentation', 'lab', 'quiz', 'exam', 'discussion', 'peer-review', 'other']
  },
  category: {
    type: String,
    required: [true, 'Assignment category is required'],
    enum: ['individual', 'group', 'pair', 'class']
  },
  maxGroupSize: {
    type: Number,
    min: [1, 'Maximum group size must be at least 1'],
    validate: {
      validator: function(v) {
        return this.category === 'individual' ? v === 1 : v >= 2;
      },
      message: 'Group assignments must allow at least 2 students per group'
    }
  },
  points: {
    type: Number,
    required: [true, 'Assignment points are required'],
    min: [1, 'Assignment must be worth at least 1 point'],
    max: [1000, 'Assignment cannot exceed 1000 points']
  },
  weight: {
    type: Number,
    required: [true, 'Assignment weight is required'],
    min: [0, 'Assignment weight cannot be negative'],
    max: [100, 'Assignment weight cannot exceed 100%']
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', 'expert'],
    default: 'medium'
  },
  estimatedTime: {
    type: Number,
    min: [15, 'Estimated time must be at least 15 minutes'],
    max: [10080, 'Estimated time cannot exceed 1 week']
  },
  instructions: {
    type: String,
    maxlength: [5000, 'Instructions cannot exceed 5000 characters']
  },
  requirements: [{
    type: String,
    maxlength: [500, 'Requirement cannot exceed 500 characters']
  }],
  rubric: [{
    criterion: {
      type: String,
      required: true,
      maxlength: [200, 'Criterion cannot exceed 200 characters']
    },
    description: {
      type: String,
      maxlength: [500, 'Criterion description cannot exceed 500 characters']
    },
    points: {
      type: Number,
      required: true,
      min: [0, 'Criterion points cannot be negative']
    },
    levels: [{
      level: {
        type: String,
        required: true,
        enum: ['excellent', 'good', 'satisfactory', 'needs-improvement', 'unsatisfactory']
      },
      description: {
        type: String,
        maxlength: [300, 'Level description cannot exceed 300 characters']
      },
      points: {
        type: Number,
        required: true,
        min: [0, 'Level points cannot be negative']
      }
    }]
  }],
  attachments: [{
    name: {
      type: String,
      required: true,
      maxlength: [100, 'File name cannot exceed 100 characters']
    },
    url: {
      type: String,
      required: true
    },
    type: {
      type: String,
      required: true,
      enum: ['document', 'image', 'video', 'audio', 'archive', 'other']
    },
    size: {
      type: Number,
      min: [0, 'File size cannot be negative']
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  submission: {
    allowedTypes: [{
      type: String,
      enum: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov', 'mp3', 'wav', 'zip', 'rar', 'other']
    }],
    maxFileSize: {
      type: Number,
      default: 10485760, // 10MB
      min: [1024, 'Maximum file size must be at least 1KB'],
      max: [104857600, 'Maximum file size cannot exceed 100MB']
    },
    maxFiles: {
      type: Number,
      default: 5,
      min: [1, 'Maximum files must be at least 1'],
      max: [20, 'Maximum files cannot exceed 20']
    },
    allowLateSubmission: {
      type: Boolean,
      default: false
    },
    latePenalty: {
      type: Number,
      default: 0,
      min: [0, 'Late penalty cannot be negative'],
      max: [100, 'Late penalty cannot exceed 100%']
    },
    gracePeriod: {
      type: Number,
      default: 0,
      min: [0, 'Grace period cannot be negative'],
      max: [1440, 'Grace period cannot exceed 24 hours in minutes']
    }
  },
  schedule: {
    assignedDate: {
      type: Date,
      required: [true, 'Assigned date is required'],
      default: Date.now
    },
    dueDate: {
      type: Date,
      required: [true, 'Due date is required'],
      validate: {
        validator: function(v) {
          return v > this.schedule.assignedDate;
        },
        message: 'Due date must be after assigned date'
      }
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      validate: {
        validator: function(v) {
          return v >= this.schedule.dueDate;
        },
        message: 'End date must be on or after due date'
      }
    }
  },
  visibility: {
    isVisible: {
      type: Boolean,
      default: true
    },
    visibleTo: [{
      type: String,
      enum: ['students', 'instructors', 'admins', 'department_heads']
    }],
    publishGrades: {
      type: Boolean,
      default: true
    },
    showRubric: {
      type: Boolean,
      default: true
    }
  },
  settings: {
    allowResubmission: {
      type: Boolean,
      default: false
    },
    maxResubmissions: {
      type: Number,
      default: 0,
      min: [0, 'Maximum resubmissions cannot be negative']
    },
    requireApproval: {
      type: Boolean,
      default: false
    },
    autoGrade: {
      type: Boolean,
      default: false
    },
    plagiarismCheck: {
      type: Boolean,
      default: false
    },
    peerReview: {
      type: Boolean,
      default: false
    },
    anonymousGrading: {
      type: Boolean,
      default: false
    }
  },
  statistics: {
    totalSubmissions: {
      type: Number,
      default: 0
    },
    onTimeSubmissions: {
      type: Number,
      default: 0
    },
    lateSubmissions: {
      type: Number,
      default: 0
    },
    averageScore: {
      type: Number,
      default: 0,
      min: [0, 'Average score cannot be negative'],
      max: [100, 'Average score cannot exceed 100']
    },
    highestScore: {
      type: Number,
      default: 0,
      min: [0, 'Highest score cannot be negative']
    },
    lowestScore: {
      type: Number,
      default: 0,
      min: [0, 'Lowest score cannot be negative']
    },
    completionRate: {
      type: Number,
      default: 0,
      min: [0, 'Completion rate cannot be negative'],
      max: [100, 'Completion rate cannot exceed 100']
    }
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'active', 'grading', 'completed', 'archived'],
    default: 'draft'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [20, 'Tag cannot exceed 20 characters']
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for assignment status
assignmentSchema.virtual('assignmentStatus').get(function() {
  const now = new Date();
  if (now < this.schedule.startDate) return 'not-started';
  if (now > this.schedule.endDate) return 'closed';
  if (now > this.schedule.dueDate) return 'overdue';
  return 'active';
});

// Virtual for time remaining
assignmentSchema.virtual('timeRemaining').get(function() {
  const now = new Date();
  const dueDate = new Date(this.schedule.dueDate);
  const diff = dueDate - now;
  
  if (diff <= 0) return 0;
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  return { days, hours, minutes, total: diff };
});

// Virtual for submission status
assignmentSchema.virtual('submissionStatus').get(function() {
  const now = new Date();
  const dueDate = new Date(this.schedule.dueDate);
  
  if (now <= dueDate) return 'open';
  if (this.submission.allowLateSubmission && now <= new Date(dueDate.getTime() + this.submission.gracePeriod * 60000)) {
    return 'late-with-grace';
  }
  return 'closed';
});

// Indexes for better query performance
assignmentSchema.index({ title: 'text', description: 'text', tags: 'text' });
assignmentSchema.index({ course: 1 });
assignmentSchema.index({ instructor: 1 });
assignmentSchema.index({ type: 1 });
assignmentSchema.index({ category: 1 });
assignmentSchema.index({ status: 1 });
assignmentSchema.index({ 'schedule.dueDate': 1 });
assignmentSchema.index({ 'schedule.startDate': 1 });

// Middleware to update statistics
assignmentSchema.pre('save', function(next) {
  if (this.isModified('statistics.totalSubmissions')) {
    if (this.statistics.totalSubmissions > 0) {
      this.statistics.completionRate = ((this.statistics.onTimeSubmissions + this.statistics.lateSubmissions) / this.statistics.totalSubmissions) * 100;
    }
  }
  next();
});

// Static method to find active assignments
assignmentSchema.statics.findActive = function() {
  const now = new Date();
  return this.find({
    status: 'active',
    'schedule.startDate': { $lte: now },
    'schedule.endDate': { $gte: now }
  });
};

// Static method to find overdue assignments
assignmentSchema.statics.findOverdue = function() {
  const now = new Date();
  return this.find({
    status: 'active',
    'schedule.dueDate': { $lt: now },
    'schedule.endDate': { $gte: now }
  });
};

// Static method to find assignments by course
assignmentSchema.statics.findByCourse = function(courseId) {
  return this.find({ course: courseId }).sort({ 'schedule.dueDate': 1 });
};

// Static method to find assignments by instructor
assignmentSchema.statics.findByInstructor = function(instructorId) {
  return this.find({ instructor: instructorId }).sort({ 'schedule.dueDate': 1 });
};

// Instance method to check if assignment is open for submission
assignmentSchema.methods.isOpenForSubmission = function() {
  const now = new Date();
  const dueDate = new Date(this.schedule.dueDate);
  
  if (now < this.schedule.startDate || now > this.schedule.endDate) return false;
  if (now <= dueDate) return true;
  if (this.submission.allowLateSubmission && now <= new Date(dueDate.getTime() + this.submission.gracePeriod * 60000)) {
    return true;
  }
  return false;
};

// Instance method to calculate late penalty
assignmentSchema.methods.calculateLatePenalty = function(submissionTime) {
  const dueDate = new Date(this.schedule.dueDate);
  const submissionDate = new Date(submissionTime);
  
  if (submissionDate <= dueDate) return 0;
  
  const gracePeriodEnd = new Date(dueDate.getTime() + this.submission.gracePeriod * 60000);
  if (submissionDate <= gracePeriodEnd) return 0;
  
  return this.submission.latePenalty;
};

// Instance method to check if student can resubmit
assignmentSchema.methods.canResubmit = function(studentId, currentSubmissions) {
  if (!this.settings.allowResubmission) return false;
  if (currentSubmissions >= this.settings.maxResubmissions) return false;
  return true;
};

module.exports = mongoose.model('Assignment', assignmentSchema);