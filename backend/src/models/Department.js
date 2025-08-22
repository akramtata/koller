const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Department name is required'],
    trim: true,
    maxlength: [100, 'Department name cannot exceed 100 characters'],
    unique: true
  },
  code: {
    type: String,
    required: [true, 'Department code is required'],
    unique: true,
    uppercase: true,
    trim: true,
    match: [/^[A-Z]{2,6}$/, 'Department code must be 2-6 uppercase letters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Department description cannot exceed 1000 characters']
  },
  shortDescription: {
    type: String,
    maxlength: [200, 'Short description cannot exceed 200 characters']
  },
  head: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    validate: {
      validator: function(v) {
        return this.model('User').findById(v).then(user => user && user.role === 'department_head');
      },
      message: 'Department head must have department_head role'
    }
  },
  faculty: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    validate: {
      validator: function(v) {
        return this.model('User').findById(v).then(user => user && user.role === 'instructor');
      },
      message: 'Faculty must have instructor role'
    }
  }],
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    validate: {
      validator: function(v) {
        return this.model('User').findById(v).then(user => user && user.role === 'student');
      },
      message: 'Students must have student role'
    }
  }],
  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  contactInfo: {
    email: {
      type: String,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
    },
    office: {
      building: String,
      room: String,
      floor: String
    },
    website: {
      type: String,
      match: [/^https?:\/\/.+/, 'Website must start with http:// or https://']
    }
  },
  location: {
    building: String,
    floor: String,
    wing: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  academicInfo: {
    established: {
      type: Date,
      default: Date.now
    },
    accreditation: [{
      body: String,
      date: Date,
      expiry: Date,
      status: {
        type: String,
        enum: ['active', 'expired', 'pending', 'suspended']
      }
    }],
    degreePrograms: [{
      name: String,
      level: {
        type: String,
        enum: ['bachelor', 'master', 'phd', 'diploma', 'certificate']
      },
      duration: Number,
      credits: Number,
      isActive: {
        type: Boolean,
        default: true
      }
    }]
  },
  resources: {
    facilities: [{
      name: String,
      description: String,
      capacity: Number,
      isAvailable: {
        type: Boolean,
        default: true
      }
    }],
    equipment: [{
      name: String,
      description: String,
      quantity: Number,
      condition: {
        type: String,
        enum: ['excellent', 'good', 'fair', 'poor', 'maintenance']
      }
    }],
    software: [{
      name: String,
      version: String,
      license: String,
      expiry: Date
    }]
  },
  budget: {
    annual: {
      type: Number,
      min: [0, 'Annual budget cannot be negative']
    },
    current: {
      type: Number,
      min: [0, 'Current budget cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD'
    },
    fiscalYear: {
      start: Date,
      end: Date
    }
  },
  statistics: {
    totalFaculty: {
      type: Number,
      default: 0
    },
    totalStudents: {
      type: Number,
      default: 0
    },
    totalCourses: {
      type: Number,
      default: 0
    },
    averageClassSize: {
      type: Number,
      default: 0
    },
    graduationRate: {
      type: Number,
      default: 0,
      min: [0, 'Graduation rate cannot be negative'],
      max: [100, 'Graduation rate cannot exceed 100']
    },
    employmentRate: {
      type: Number,
      default: 0,
      min: [0, 'Employment rate cannot be negative'],
      max: [100, 'Employment rate cannot exceed 100']
    }
  },
  policies: {
    grading: {
      type: String,
      maxlength: [1000, 'Grading policy cannot exceed 1000 characters']
    },
    attendance: {
      type: String,
      maxlength: [1000, 'Attendance policy cannot exceed 1000 characters']
    },
    academicIntegrity: {
      type: String,
      maxlength: [1000, 'Academic integrity policy cannot exceed 1000 characters']
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'archived'],
    default: 'active'
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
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

// Virtual for department status
departmentSchema.virtual('statusInfo').get(function() {
  if (this.status === 'active') {
    if (this.statistics.totalFaculty === 0) return 'active-no-faculty';
    if (this.statistics.totalStudents === 0) return 'active-no-students';
    return 'active-operational';
  }
  return this.status;
});

// Virtual for department size
departmentSchema.virtual('size').get(function() {
  if (this.statistics.totalStudents > 1000) return 'large';
  if (this.statistics.totalStudents > 500) return 'medium';
  if (this.statistics.totalStudents > 100) return 'small';
  return 'very-small';
});

// Virtual for department efficiency
departmentSchema.virtual('efficiency').get(function() {
  if (this.statistics.totalFaculty === 0) return 0;
  return this.statistics.totalStudents / this.statistics.totalFaculty;
});

// Indexes for better query performance
departmentSchema.index({ name: 'text', description: 'text', tags: 'text' });
departmentSchema.index({ code: 1 });
departmentSchema.index({ head: 1 });
departmentSchema.index({ status: 1 });
departmentSchema.index({ isPublic: 1 });
departmentSchema.index({ featured: 1 });

// Middleware to update statistics
departmentSchema.pre('save', function(next) {
  if (this.isModified('faculty')) {
    this.statistics.totalFaculty = this.faculty.length;
  }
  if (this.isModified('students')) {
    this.statistics.totalStudents = this.students.length;
  }
  if (this.isModified('courses')) {
    this.statistics.totalCourses = this.courses.length;
  }
  next();
});

// Static method to find active departments
departmentSchema.statics.findActive = function() {
  return this.find({ status: 'active', isPublic: true });
};

// Static method to find featured departments
departmentSchema.statics.findFeatured = function() {
  return this.find({ featured: true, status: 'active', isPublic: true });
};

// Static method to find departments by faculty count
departmentSchema.statics.findByFacultyCount = function(minCount) {
  return this.find({ 'statistics.totalFaculty': { $gte: minCount } });
};

// Instance method to check if department is operational
departmentSchema.methods.isOperational = function() {
  return this.status === 'active' && 
         this.statistics.totalFaculty > 0 && 
         this.statistics.totalStudents > 0;
};

// Instance method to get department capacity
departmentSchema.methods.getCapacity = function() {
  return this.statistics.totalFaculty * 25; // Assuming 25 students per faculty member
};

module.exports = mongoose.model('Department', departmentSchema); 