const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Organization name is required'],
    trim: true,
    maxlength: [100, 'Organization name cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: [true, 'Organization slug is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens']
  },
  type: {
    type: String,
    required: [true, 'Organization type is required'],
    enum: ['university', 'school', 'corporate', 'training-center', 'individual', 'consulting']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  logo: {
    type: String,
    default: ''
  },
  banner: {
    type: String,
    default: ''
  },
  website: {
    type: String,
    match: [/^https?:\/\/.+/, 'Website must start with http:// or https://']
  },
  contactInfo: {
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    phone: {
      type: String,
      match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    }
  },
  subscription: {
    plan: {
      type: String,
      required: [true, 'Subscription plan is required'],
      enum: ['free', 'basic', 'professional', 'enterprise', 'custom']
    },
    status: {
      type: String,
      enum: ['active', 'trial', 'expired', 'cancelled', 'suspended'],
      default: 'trial'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      required: [true, 'Subscription end date is required']
    },
    trialEndDate: {
      type: Date,
      default: function() {
        return new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // 14 days trial
      }
    },
    maxUsers: {
      type: Number,
      required: [true, 'Maximum users limit is required'],
      min: [1, 'Maximum users must be at least 1']
    },
    maxCourses: {
      type: Number,
      required: [true, 'Maximum courses limit is required'],
      min: [1, 'Maximum courses must be at least 1']
    },
    maxStorage: {
      type: Number, // in MB
      required: [true, 'Maximum storage limit is required'],
      min: [100, 'Maximum storage must be at least 100 MB']
    },
    features: [{
      name: {
        type: String,
        required: true
      },
      enabled: {
        type: Boolean,
        default: true
      },
      limit: {
        type: Number,
        default: -1 // -1 means unlimited
      }
    }],
    paymentMethod: {
      type: String,
      enum: ['stripe', 'paypal', 'bank-transfer', 'invoice']
    },
    stripeCustomerId: String,
    paypalCustomerId: String,
    lastBillingDate: Date,
    nextBillingDate: Date,
    autoRenew: {
      type: Boolean,
      default: true
    }
  },
  billing: {
    currency: {
      type: String,
      default: 'USD',
      enum: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
    },
    monthlyPrice: {
      type: Number,
      required: [true, 'Monthly price is required'],
      min: [0, 'Monthly price cannot be negative']
    },
    annualPrice: {
      type: Number,
      min: [0, 'Annual price cannot be negative']
    },
    discount: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      max: [100, 'Discount cannot exceed 100%']
    },
    taxRate: {
      type: Number,
      default: 0,
      min: [0, 'Tax rate cannot be negative'],
      max: [100, 'Tax rate cannot exceed 100%']
    },
    invoices: [{
      invoiceNumber: {
        type: String,
        required: true
      },
      amount: {
        type: Number,
        required: true
      },
      currency: {
        type: String,
        default: 'USD'
      },
      status: {
        type: String,
        enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
        default: 'draft'
      },
      dueDate: Date,
      paidDate: Date,
      pdfUrl: String
    }]
  },
  settings: {
    branding: {
      primaryColor: {
        type: String,
        default: '#3B82F6'
      },
      secondaryColor: {
        type: String,
        default: '#1F2937'
      },
      logoUrl: String,
      faviconUrl: String,
      customCSS: String,
      customJS: String
    },
    features: {
      enableAnalytics: {
        type: Boolean,
        default: true
      },
      enableAPI: {
        type: Boolean,
        default: false
      },
      enableSSO: {
        type: Boolean,
        default: false
      },
      enableWhiteLabel: {
        type: Boolean,
        default: false
      },
      enableCustomDomain: {
        type: Boolean,
        default: false
      },
      enableAdvancedSecurity: {
        type: Boolean,
        default: false
      }
    },
    integrations: {
      googleAnalytics: String,
      googleTagManager: String,
      facebookPixel: String,
      intercom: String,
      zendesk: String,
      slack: String,
      teams: String
    },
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
    }
  },
  statistics: {
    totalUsers: {
      type: Number,
      default: 0
    },
    totalCourses: {
      type: Number,
      default: 0
    },
    totalRevenue: {
      type: Number,
      default: 0
    },
    monthlyActiveUsers: {
      type: Number,
      default: 0
    },
    courseCompletionRate: {
      type: Number,
      default: 0,
      min: [0, 'Completion rate cannot be negative'],
      max: [100, 'Completion rate cannot exceed 100']
    },
    averageUserRating: {
      type: Number,
      default: 0,
      min: [0, 'Average rating cannot be negative'],
      max: [5, 'Average rating cannot exceed 5']
    }
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended', 'pending'],
    default: 'pending'
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  verificationExpires: Date,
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

// Virtual for subscription status
organizationSchema.virtual('subscriptionStatus').get(function() {
  const now = new Date();
  
  if (this.subscription.status === 'trial') {
    if (now > this.subscription.trialEndDate) {
      return 'trial-expired';
    }
    return 'trial';
  }
  
  if (this.subscription.status === 'active') {
    if (now > this.subscription.endDate) {
      return 'expired';
    }
    return 'active';
  }
  
  return this.subscription.status;
});

// Virtual for days remaining in trial
organizationSchema.virtual('trialDaysRemaining').get(function() {
  if (this.subscription.status !== 'trial') return 0;
  
  const now = new Date();
  const trialEnd = new Date(this.subscription.trialEndDate);
  const diff = trialEnd - now;
  
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Virtual for subscription days remaining
organizationSchema.virtual('subscriptionDaysRemaining').get(function() {
  if (this.subscription.status !== 'active') return 0;
  
  const now = new Date();
  const endDate = new Date(this.subscription.endDate);
  const diff = endDate - now;
  
  if (diff <= 0) return 0;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

// Virtual for usage percentage
organizationSchema.virtual('usagePercentage').get(function() {
  const userUsage = (this.statistics.totalUsers / this.subscription.maxUsers) * 100;
  const courseUsage = (this.statistics.totalCourses / this.subscription.maxCourses) * 100;
  
  return Math.max(userUsage, courseUsage);
});

// Indexes for better query performance
organizationSchema.index({ slug: 1 });
organizationSchema.index({ 'subscription.plan': 1 });
organizationSchema.index({ 'subscription.status': 1 });
organizationSchema.index({ status: 1 });
organizationSchema.index({ type: 1 });
organizationSchema.index({ 'subscription.endDate': 1 });
organizationSchema.index({ 'subscription.trialEndDate': 1 });

// Middleware to update timestamps
organizationSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to find active organizations
organizationSchema.statics.findActive = function() {
  return this.find({ status: 'active' });
};

// Static method to find organizations by plan
organizationSchema.statics.findByPlan = function(plan) {
  return this.find({ 'subscription.plan': plan });
};

// Static method to find organizations expiring soon
organizationSchema.statics.findExpiringSoon = function(days = 7) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  
  return this.find({
    'subscription.status': 'active',
    'subscription.endDate': { $lte: date }
  });
};

// Instance method to check if organization can add user
organizationSchema.methods.canAddUser = function() {
  return this.statistics.totalUsers < this.subscription.maxUsers;
};

// Instance method to check if organization can add course
organizationSchema.methods.canAddCourse = function() {
  return this.statistics.totalCourses < this.subscription.maxCourses;
};

// Instance method to check if feature is enabled
organizationSchema.methods.isFeatureEnabled = function(featureName) {
  const feature = this.subscription.features.find(f => f.name === featureName);
  return feature && feature.enabled;
};

// Instance method to check if organization is in trial
organizationSchema.methods.isInTrial = function() {
  const now = new Date();
  return this.subscription.status === 'trial' && now <= this.subscription.trialEndDate;
};

// Instance method to check if subscription is active
organizationSchema.methods.isSubscriptionActive = function() {
  const now = new Date();
  return this.subscription.status === 'active' && now <= this.subscription.endDate;
};

module.exports = mongoose.model('Organization', organizationSchema);
