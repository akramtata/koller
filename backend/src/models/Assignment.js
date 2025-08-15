const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  dueDate: { type: Date, required: true },
  totalPoints: { type: Number, required: true, min: 0 },
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  isActive: { type: Boolean, default: true },
  attachmentUrl: { type: String },
  attachmentName: { type: String },
  attachmentSize: { type: Number },
  attachmentType: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Assignment', assignmentSchema);