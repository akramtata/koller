const mongoose = require('mongoose');

const assignmentSubmissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  submissionText: { type: String },
  fileUrl: { type: String },
  fileName: { type: String },
  fileSize: { type: Number },
  fileType: { type: String },
  submissionDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['submitted', 'graded', 'returned', 'late'], default: 'submitted' },
  grade: { type: Number, min: 0 },
  feedback: { type: String },
  gradedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  gradedAt: { type: Date },
  isLate: { type: Boolean, default: false },
  latePenalty: { type: Number, min: 0, max: 100 },
  resubmissionCount: { type: Number, default: 0 },
  lastResubmissionDate: { type: Date }
}, {
  timestamps: true
});

assignmentSubmissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model('AssignmentSubmission', assignmentSubmissionSchema); 