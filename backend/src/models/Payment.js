const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization is required']
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  type: {
    type: String,
    required: [true, 'Payment type is required'],
    enum: ['subscription', 'one-time', 'upgrade', 'downgrade', 'addon', 'refund', 'credit']
  },
  status: {
    type: String,
    required: [true, 'Payment status is required'],
    enum: ['pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded', 'disputed'],
    default: 'pending'
  },
  amount: {
    type: Number,
    required: [true, 'Payment amount is required'],
    min: [0, 'Payment amount cannot be negative']
  },
  currency: {
    type: String,
    required: [true, 'Currency is required'],
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD']
  },
  originalAmount: {
    type: Number,
    min: [0, 'Original amount cannot be negative']
  },
  discount: {
    type: Number,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%']
  },
  tax: {
    type: Number,
    min: [0, 'Tax cannot be negative']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount cannot be negative']
  },
  billingCycle: {
    type: String,
    enum: ['monthly', 'annual', 'one-time'],
    required: [true, 'Billing cycle is required']
  },
  subscription: {
    plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubscriptionPlan'
    },
    startDate: Date,
    endDate: Date,
    autoRenew: {
      type: Boolean,
      default: true
    },
    nextBillingDate: Date
  },
  paymentMethod: {
    type: {
      type: String,
      required: [true, 'Payment method type is required'],
      enum: ['stripe', 'paypal', 'bank-transfer', 'credit-card', 'debit-card', 'invoice']
    },
    details: {
      stripePaymentIntentId: String,
      paypalPaymentId: String,
      cardLast4: String,
      cardBrand: String,
      bankAccountLast4: String
    },
    isDefault: {
      type: Boolean,
      default: false
    }
  },
  metadata: {
    invoiceNumber: {
      type: String,
      unique: true,
      required: [true, 'Invoice number is required']
    },
    description: String,
    notes: String,
    tags: [String],
    customFields: mongoose.Schema.Types.Mixed
  },
  processing: {
    gateway: {
      type: String,
      enum: ['stripe', 'paypal', 'square', 'razorpay', 'other']
    },
    transactionId: String,
    gatewayTransactionId: String,
    processingFee: {
      type: Number,
      min: [0, 'Processing fee cannot be negative']
    },
    gatewayResponse: mongoose.Schema.Types.Mixed,
    errorCode: String,
    errorMessage: String,
    retryCount: {
      type: Number,
      default: 0,
      min: [0, 'Retry count cannot be negative']
    }
  },
  refund: {
    amount: {
      type: Number,
      min: [0, 'Refund amount cannot be negative']
    },
    reason: {
      type: String,
      enum: ['requested', 'duplicate', 'fraudulent', 'service-not-received', 'other']
    },
    notes: String,
    processedAt: Date,
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  webhooks: [{
    event: String,
    status: {
      type: String,
      enum: ['received', 'processed', 'failed']
    },
    receivedAt: Date,
    processedAt: Date,
    payload: mongoose.Schema.Types.Mixed,
    error: String
  }],
  notifications: {
    emailSent: {
      type: Boolean,
      default: false
    },
    emailSentAt: Date,
    smsSent: {
      type: Boolean,
      default: false
    },
    smsSentAt: Date,
    pushSent: {
      type: Boolean,
      default: false
    },
    pushSentAt: Date
  },
  audit: {
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    ipAddress: String,
    userAgent: String,
    location: {
      country: String,
      city: String,
      ip: String
    }
  },
  scheduledAt: Date,
  processedAt: Date,
  failedAt: Date,
  cancelledAt: Date,
  refundedAt: Date,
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

// Virtual for payment age
paymentSchema.virtual('age').get(function() {
  const now = new Date();
  const created = new Date(this.createdAt);
  const diff = now - created;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
});

// Virtual for is overdue
paymentSchema.virtual('isOverdue').get(function() {
  if (this.status !== 'pending') return false;
  
  const now = new Date();
  const created = new Date(this.createdAt);
  const daysSinceCreation = Math.floor((now - created) / (1000 * 60 * 60 * 24));
  
  return daysSinceCreation > 30; // Consider overdue after 30 days
});

// Virtual for payment method display
paymentSchema.virtual('paymentMethodDisplay').get(function() {
  if (this.paymentMethod.type === 'credit-card' || this.paymentMethod.type === 'debit-card') {
    return `${this.paymentMethod.details.cardBrand} •••• ${this.paymentMethod.details.cardLast4}`;
  }
  
  if (this.paymentMethod.type === 'bank-transfer') {
    return `Bank Account •••• ${this.paymentMethod.details.bankAccountLast4}`;
  }
  
  return this.paymentMethod.type.charAt(0).toUpperCase() + this.paymentMethod.type.slice(1);
});

// Virtual for status color
paymentSchema.virtual('statusColor').get(function() {
  const statusColors = {
    pending: 'yellow',
    processing: 'blue',
    completed: 'green',
    failed: 'red',
    cancelled: 'gray',
    refunded: 'orange',
    disputed: 'purple'
  };
  
  return statusColors[this.status] || 'gray';
});

// Indexes for better query performance
paymentSchema.index({ organization: 1 });
paymentSchema.index({ user: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ type: 1 });
paymentSchema.index({ 'metadata.invoiceNumber': 1 });
paymentSchema.index({ createdAt: 1 });
paymentSchema.index({ 'processing.transactionId': 1 });
paymentSchema.index({ 'subscription.nextBillingDate': 1 });

// Compound indexes
paymentSchema.index({ organization: 1, status: 1 });
paymentSchema.index({ organization: 1, createdAt: 1 });
paymentSchema.index({ user: 1, status: 1 });

// Middleware to update timestamps
paymentSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  
  // Auto-generate invoice number if not provided
  if (!this.metadata.invoiceNumber) {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.random().toString(36).substr(2, 4).toUpperCase();
    this.metadata.invoiceNumber = `INV-${timestamp}-${random}`;
  }
  
  next();
});

// Static method to find pending payments
paymentSchema.statics.findPending = function() {
  return this.find({ status: 'pending' });
};

// Static method to find overdue payments
paymentSchema.statics.findOverdue = function() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  return this.find({
    status: 'pending',
    createdAt: { $lt: thirtyDaysAgo }
  });
};

// Static method to find payments by organization
paymentSchema.statics.findByOrganization = function(organizationId) {
  return this.find({ organization: organizationId }).sort({ createdAt: -1 });
};

// Static method to find payments by user
paymentSchema.statics.findByUser = function(userId) {
  return this.find({ user: userId }).sort({ createdAt: -1 });
};

// Static method to find successful payments
paymentSchema.statics.findSuccessful = function() {
  return this.find({ status: 'completed' });
};

// Static method to calculate revenue
paymentSchema.statics.calculateRevenue = async function(organizationId, startDate, endDate) {
  const match = { organization: organizationId, status: 'completed' };
  
  if (startDate && endDate) {
    match.createdAt = { $gte: startDate, $lte: endDate };
  }
  
  const result = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        totalPayments: { $sum: 1 },
        averageAmount: { $avg: '$totalAmount' }
      }
    }
  ]);
  
  return result[0] || { totalRevenue: 0, totalPayments: 0, averageAmount: 0 };
};

// Instance method to process payment
paymentSchema.methods.processPayment = async function() {
  try {
    this.status = 'processing';
    this.processedAt = new Date();
    await this.save();
    
    // Here you would integrate with payment gateways
    // For now, we'll simulate a successful payment
    
    setTimeout(async () => {
      this.status = 'completed';
      await this.save();
    }, 2000);
    
    return true;
  } catch (error) {
    this.status = 'failed';
    this.failedAt = new Date();
    this.processing.errorMessage = error.message;
    await this.save();
    return false;
  }
};

// Instance method to refund payment
paymentSchema.methods.refundPayment = async function(amount, reason, notes) {
  if (this.status !== 'completed') {
    throw new Error('Only completed payments can be refunded');
  }
  
  if (amount > this.totalAmount) {
    throw new Error('Refund amount cannot exceed total amount');
  }
  
  this.refund.amount = amount;
  this.refund.reason = reason;
  this.refund.notes = notes;
  this.status = 'refunded';
  this.refundedAt = new Date();
  
  await this.save();
  return true;
};

// Instance method to cancel payment
paymentSchema.methods.cancelPayment = async function() {
  if (this.status !== 'pending' && this.status !== 'processing') {
    throw new Error('Only pending or processing payments can be cancelled');
  }
  
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  
  await this.save();
  return true;
};

// Instance method to retry payment
paymentSchema.methods.retryPayment = async function() {
  if (this.status !== 'failed') {
    throw new Error('Only failed payments can be retried');
  }
  
  if (this.processing.retryCount >= 3) {
    throw new Error('Maximum retry attempts exceeded');
  }
  
  this.processing.retryCount += 1;
  this.status = 'pending';
  this.failedAt = undefined;
  this.processing.errorCode = undefined;
  this.processing.errorMessage = undefined;
  
  await this.save();
  return true;
};

module.exports = mongoose.model('Payment', paymentSchema);
