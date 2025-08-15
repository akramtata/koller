const mongoose = require('mongoose');

const courseEnrollmentSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  enrolledAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'completed', 'dropped'], default: 'active' },
  grade: { type: String },
  progress: { type: Number, min: 0, max: 100, default: 0 }
}, {
  timestamps: true
});

courseEnrollmentSchema.index({ courseId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('CourseEnrollment', courseEnrollmentSchema); 