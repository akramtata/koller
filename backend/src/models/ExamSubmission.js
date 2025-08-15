const mongoose = require('mongoose');

const examSubmissionSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  answers: { type: mongoose.Schema.Types.Mixed, required: true },
  submissionDate: { type: Date, default: Date.now },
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

examSubmissionSchema.index({ examId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model('ExamSubmission', examSubmissionSchema); 