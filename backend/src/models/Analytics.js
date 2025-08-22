const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization is required']
  },
  type: {
    type: String,
    required: [true, 'Analytics type is required'],
    enum: ['pageview', 'event', 'performance', 'error', 'user_behavior', 'business', 'system']
  },
  category: {
    type: String,
    required: [true, 'Analytics category is required'],
    enum: ['user', 'course', 'payment', 'system', 'marketing', 'support', 'other']
  },
  action: {
    type: String,
    required: [true, 'Analytics action is required'],
    maxlength: [100, 'Action cannot exceed 100 characters']
  },
  label: {
    type: String,
    maxlength: [200, 'Label cannot exceed 200 characters']
  },
  value: {
    type: Number,
    min: [0, 'Value cannot be negative']
  },
  metadata: {
    page: String,
    referrer: String,
    userAgent: String,
    ipAddress: String,
    location: {
      country: String,
      city: String,
      region: String,
      timezone: String
    },
    device: {
      type: String,
      brand: String,
      model: String,
      os: String,
      browser: String,
      version: String
    },
    session: {
      id: String,
      duration: Number, // in seconds
      startTime: Date,
      endTime: Date
    },
    custom: mongoose.Schema.Types.Mixed
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  date: {
    year: {
      type: Number,
      required: true
    },
    month: {
      type: Number,
      required: true
    },
    day: {
      type: Number,
      required: true
    },
    hour: {
      type: Number,
      required: true
    },
    week: {
      type: Number,
      required: true
    }
  },
  performance: {
    loadTime: Number, // in milliseconds
    responseTime: Number, // in milliseconds
    memoryUsage: Number, // in MB
    cpuUsage: Number, // percentage
    networkLatency: Number, // in milliseconds
    errorCount: Number
  },
  business: {
    revenue: Number,
    conversionRate: Number,
    customerLifetimeValue: Number,
    churnRate: Number,
    acquisitionCost: Number,
    retentionRate: Number
  },
  userBehavior: {
    timeOnPage: Number, // in seconds
    scrollDepth: Number, // percentage
    clickCount: Number,
    formSubmissions: Number,
    videoWatched: Number, // percentage
    courseProgress: Number, // percentage
    completionRate: Number // percentage
  },
  system: {
    uptime: Number, // percentage
    responseTime: Number, // in milliseconds
    errorRate: Number, // percentage
    throughput: Number, // requests per second
    queueLength: Number,
    activeConnections: Number
  },
  tags: [String],
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  isProcessed: {
    type: Boolean,
    default: false
  },
  processedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for formatted date
analyticsSchema.virtual('formattedDate').get(function() {
  return `${this.date.year}-${String(this.date.month).padStart(2, '0')}-${String(this.date.day).padStart(2, '0')}`;
});

// Virtual for formatted time
analyticsSchema.virtual('formattedTime').get(function() {
  return `${String(this.date.hour).padStart(2, '0')}:00`;
});

// Virtual for is recent
analyticsSchema.virtual('isRecent').get(function() {
  const now = new Date();
  const eventTime = new Date(this.timestamp);
  const diffHours = (now - eventTime) / (1000 * 60 * 60);
  return diffHours <= 24;
});

// Virtual for performance score
analyticsSchema.virtual('performanceScore').get(function() {
  if (!this.performance || !this.performance.loadTime) return null;
  
  if (this.performance.loadTime < 1000) return 'excellent';
  if (this.performance.loadTime < 3000) return 'good';
  if (this.performance.loadTime < 5000) return 'fair';
  return 'poor';
});

// Indexes for better query performance
analyticsSchema.index({ organization: 1 });
analyticsSchema.index({ type: 1 });
analyticsSchema.index({ category: 1 });
analyticsSchema.index({ timestamp: 1 });
analyticsSchema.index({ 'date.year': 1, 'date.month': 1, 'date.day': 1 });
analyticsSchema.index({ 'date.year': 1, 'date.month': 1 });
analyticsSchema.index({ user: 1 });
analyticsSchema.index({ course: 1 });
analyticsSchema.index({ action: 1 });
analyticsSchema.index({ isProcessed: 1 });

// Compound indexes for common queries
analyticsSchema.index({ organization: 1, type: 1, timestamp: 1 });
analyticsSchema.index({ organization: 1, category: 1, timestamp: 1 });
analyticsSchema.index({ organization: 1, 'date.year': 1, 'date.month': 1 });

// Middleware to set date fields
analyticsSchema.pre('save', function(next) {
  const date = new Date(this.timestamp || Date.now());
  
  this.date = {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: date.getHours(),
    week: Math.ceil(date.getDate() / 7)
  };
  
  next();
});

// Static method to find analytics by date range
analyticsSchema.statics.findByDateRange = function(organizationId, startDate, endDate, type = null) {
  const match = { organization: organizationId };
  
  if (startDate && endDate) {
    match.timestamp = { $gte: startDate, $lte: endDate };
  }
  
  if (type) {
    match.type = type;
  }
  
  return this.find(match).sort({ timestamp: -1 });
};

// Static method to find analytics by category
analyticsSchema.statics.findByCategory = function(organizationId, category, limit = 100) {
  return this.find({ organization: organizationId, category })
    .sort({ timestamp: -1 })
    .limit(limit);
};

// Static method to get user behavior analytics
analyticsSchema.statics.getUserBehavior = async function(organizationId, userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        organization: mongoose.Types.ObjectId(organizationId),
        user: mongoose.Types.ObjectId(userId),
        timestamp: { $gte: startDate },
        type: 'user_behavior'
      }
    },
    {
      $group: {
        _id: '$action',
        count: { $sum: 1 },
        totalValue: { $sum: '$value' },
        averageValue: { $avg: '$value' },
        lastOccurrence: { $max: '$timestamp' }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Static method to get course analytics
analyticsSchema.statics.getCourseAnalytics = async function(organizationId, courseId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        organization: mongoose.Types.ObjectId(organizationId),
        course: mongoose.Types.ObjectId(courseId),
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          action: '$action',
          category: '$category'
        },
        count: { $sum: 1 },
        totalValue: { $sum: '$value' },
        averageValue: { $avg: '$value' },
        uniqueUsers: { $addToSet: '$user' }
      }
    },
    {
      $group: {
        _id: '$_id.category',
        actions: {
          $push: {
            action: '$_id.action',
            count: '$count',
            totalValue: '$totalValue',
            averageValue: '$averageValue',
            uniqueUsers: { $size: '$uniqueUsers' }
          }
        }
      }
    }
  ]);
};

// Static method to get business metrics
analyticsSchema.statics.getBusinessMetrics = async function(organizationId, startDate, endDate) {
  const match = { organization: mongoose.Types.ObjectId(organizationId) };
  
  if (startDate && endDate) {
    match.timestamp = { $gte: startDate, $lte: endDate };
  }
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalEvents: { $sum: 1 },
        totalRevenue: { $sum: '$business.revenue' },
        averageConversionRate: { $avg: '$business.conversionRate' },
        averageCustomerLifetimeValue: { $avg: '$business.customerLifetimeValue' },
        averageChurnRate: { $avg: '$business.churnRate' },
        averageAcquisitionCost: { $avg: '$business.acquisitionCost' },
        averageRetentionRate: { $avg: '$business.retentionRate' }
      }
    }
  ]);
};

// Static method to get performance metrics
analyticsSchema.statics.getPerformanceMetrics = async function(organizationId, startDate, endDate) {
  const match = { 
    organization: mongoose.Types.ObjectId(organizationId),
    type: 'performance'
  };
  
  if (startDate && endDate) {
    match.timestamp = { $gte: startDate, $lte: endDate };
  }
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        averageLoadTime: { $avg: '$performance.loadTime' },
        averageResponseTime: { $avg: '$performance.responseTime' },
        averageMemoryUsage: { $avg: '$performance.memoryUsage' },
        averageCpuUsage: { $avg: '$performance.cpuUsage' },
        averageNetworkLatency: { $avg: '$performance.networkLatency' },
        totalErrors: { $sum: '$performance.errorCount' },
        totalEvents: { $sum: 1 }
      }
    }
  ]);
};

// Static method to get daily trends
analyticsSchema.statics.getDailyTrends = async function(organizationId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.aggregate([
    {
      $match: {
        organization: mongoose.Types.ObjectId(organizationId),
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: {
          year: '$date.year',
          month: '$date.month',
          day: '$date.day'
        },
        totalEvents: { $sum: 1 },
        uniqueUsers: { $addToSet: '$user' },
        totalValue: { $sum: '$value' }
      }
    },
    {
      $addFields: {
        date: {
          $dateFromParts: {
            year: '$_id.year',
            month: '$_id.month',
            day: '$_id.day'
          }
        },
        uniqueUserCount: { $size: '$uniqueUsers' }
      }
    },
    { $sort: { date: 1 } },
    { $project: { _id: 0, date: 1, totalEvents: 1, uniqueUserCount: 1, totalValue: 1 } }
  ]);
};

// Instance method to mark as processed
analyticsSchema.methods.markAsProcessed = async function() {
  this.isProcessed = true;
  this.processedAt = new Date();
  await this.save();
  return true;
};

// Instance method to add custom metadata
analyticsSchema.methods.addCustomMetadata = function(key, value) {
  if (!this.metadata.custom) {
    this.metadata.custom = {};
  }
  this.metadata.custom[key] = value;
  return this;
};

module.exports = mongoose.model('Analytics', analyticsSchema);
