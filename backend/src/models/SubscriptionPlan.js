const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Plan name is required'],
    trim: true,
    maxlength: [50, 'Plan name cannot exceed 50 characters']
  },
  slug: {
    type: String,
    required: [true, 'Plan slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  description: {
    type: String,
    required: [true, 'Plan description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  type: {
    type: String,
    required: [true, 'Plan type is required'],
    enum: ['free', 'basic', 'professional', 'enterprise', 'custom'],
    default: 'basic'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  isCustom: {
    type: Boolean,
    default: false
  },
  pricing: {
    monthly: {
      type: Number,
      required: [true, 'Monthly price is required'],
      min: [0, 'Monthly price cannot be negative']
    },
    annual: {
      type: Number,
      min: [0, 'Annual price cannot be negative']
    },
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'annual', 'both'],
      default: 'both'
    },
    discount: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100%']
    },
    setupFee: {
      type: Number,
      default: 0,
      min: [0, 'Setup fee cannot be negative']
    },
    trialDays: {
      type: Number,
      default: 14,
      min: [0, 'Trial days cannot be negative'],
      max: [90, 'Trial days cannot exceed 90']
    }
  },
  limits: {
    users: {
      type: Number,
      required: [true, 'User limit is required'],
      min: [1, 'User limit must be at least 1']
    },
    courses: {
      type: Number,
      required: [true, 'Course limit is required'],
      min: [1, 'Course limit must be at least 1']
    },
    storage: {
      type: Number, // in MB
      required: [true, 'Storage limit is required'],
      min: [100, 'Storage limit must be at least 100 MB']
    },
    bandwidth: {
      type: Number, // in GB
      default: 10,
      min: [1, 'Bandwidth limit must be at least 1 GB']
    },
    apiCalls: {
      type: Number,
      default: 1000,
      min: [0, 'API calls limit cannot be negative']
    },
    customDomains: {
      type: Number,
      default: 0,
      min: [0, 'Custom domains limit cannot be negative']
    },
    whiteLabel: {
      type: Boolean,
      default: false
    }
  },
  features: [{
    name: {
      type: String,
      required: true
    },
    description: {
      type: String,
      maxlength: [200, 'Feature description cannot exceed 200 characters']
    },
    enabled: {
      type: Boolean,
      default: true
    },
    limit: {
      type: Number,
      default: -1 // -1 means unlimited
    },
    category: {
      type: String,
      enum: ['core', 'advanced', 'premium', 'enterprise'],
      default: 'core'
    }
  }],
  addons: [{
    name: {
      type: String,
      required: true
    },
    description: String,
    price: {
      type: Number,
      required: true,
      min: [0, 'Addon price cannot be negative']
    },
    billingCycle: {
      type: String,
      enum: ['monthly', 'annual', 'one-time'],
      default: 'monthly'
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  restrictions: {
    maxFileSize: {
      type: Number, // in MB
      default: 10,
      min: [1, 'Max file size must be at least 1 MB']
    },
    allowedFileTypes: [{
      type: String,
      enum: ['pdf', 'doc', 'docx', 'txt', 'rtf', 'jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov', 'mp3', 'wav', 'zip', 'rar']
    }],
    maxCourseDuration: {
      type: Number, // in hours
      default: 100,
      min: [1, 'Max course duration must be at least 1 hour']
    },
    maxAssignmentSize: {
      type: Number, // in MB
      default: 25,
      min: [1, 'Max assignment size must be at least 1 MB']
    }
  },
  support: {
    level: {
      type: String,
      enum: ['basic', 'priority', 'dedicated'],
      default: 'basic'
    },
    responseTime: {
      type: String,
      enum: ['24h', '12h', '4h', '2h', '1h'],
      default: '24h'
    },
    channels: [{
      type: String,
      enum: ['email', 'chat', 'phone', 'ticket', 'video-call'],
      default: 'email'
    }],
    hours: {
      type: String,
      enum: ['business-hours', 'extended-hours', '24-7'],
      default: 'business-hours'
    }
  },
  metadata: {
    sortOrder: {
      type: Number,
      default: 0
    },
    tags: [String],
    category: {
      type: String,
      enum: ['starter', 'growth', 'scale', 'enterprise'],
      default: 'starter'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for annual savings
subscriptionPlanSchema.virtual('annualSavings').get(function() {
  if (!this.pricing.annual || !this.pricing.monthly) return 0;
  
  const monthlyTotal = this.pricing.monthly * 12;
  const annualTotal = this.pricing.annual;
  
  if (monthlyTotal <= annualTotal) return 0;
  
  return monthlyTotal - annualTotal;
});

// Virtual for annual savings percentage
subscriptionPlanSchema.virtual('annualSavingsPercentage').get(function() {
  if (!this.pricing.annual || !this.pricing.monthly) return 0;
  
  const monthlyTotal = this.pricing.monthly * 12;
  const annualTotal = this.pricing.annual;
  
  if (monthlyTotal <= annualTotal) return 0;
  
  return Math.round(((monthlyTotal - annualTotal) / monthlyTotal) * 100);
});

// Virtual for effective monthly price (annual)
subscriptionPlanSchema.virtual('effectiveMonthlyPrice').get(function() {
  if (!this.pricing.annual) return this.pricing.monthly;
  
  return Math.round(this.pricing.annual / 12 * 100) / 100;
});

// Virtual for feature count
subscriptionPlanSchema.virtual('featureCount').get(function() {
  return this.features.filter(f => f.enabled).length;
});

// Virtual for is unlimited
subscriptionPlanSchema.virtual('isUnlimited').get(function() {
  return this.limits.users === -1 || this.limits.courses === -1;
});

// Indexes for better query performance
subscriptionPlanSchema.index({ slug: 1 });
subscriptionPlanSchema.index({ type: 1 });
subscriptionPlanSchema.index({ isActive: 1 });
subscriptionPlanSchema.index({ 'pricing.monthly': 1 });
subscriptionPlanSchema.index({ 'metadata.sortOrder': 1 });

// Middleware to update timestamps
subscriptionPlanSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to find active plans
subscriptionPlanSchema.statics.findActive = function() {
  return this.find({ isActive: true }).sort({ 'metadata.sortOrder': 1, 'pricing.monthly': 1 });
};

// Static method to find plans by type
subscriptionPlanSchema.statics.findByType = function(type) {
  return this.find({ type, isActive: true });
};

// Static method to find popular plans
subscriptionPlanSchema.statics.findPopular = function() {
  return this.find({ isPopular: true, isActive: true });
};

// Instance method to check if plan supports feature
subscriptionPlanSchema.methods.supportsFeature = function(featureName) {
  const feature = this.features.find(f => f.name === featureName);
  return feature && feature.enabled;
};

// Instance method to get feature limit
subscriptionPlanSchema.methods.getFeatureLimit = function(featureName) {
  const feature = this.features.find(f => f.name === featureName);
  return feature ? feature.limit : 0;
};

// Instance method to check if plan is suitable for user count
subscriptionPlanSchema.methods.isSuitableForUsers = function(userCount) {
  if (this.limits.users === -1) return true; // Unlimited
  return userCount <= this.limits.users;
};

// Instance method to check if plan is suitable for course count
subscriptionPlanSchema.methods.isSuitableForCourses = function(courseCount) {
  if (this.limits.courses === -1) return true; // Unlimited
  return courseCount <= this.limits.courses;
};

// Instance method to get upgrade suggestions
subscriptionPlanSchema.methods.getUpgradeSuggestions = function() {
  // This would typically query other plans to find suitable upgrades
  return [];
};

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
