const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String },
  credits: { type: Number, required: true, min: 1, max: 6 },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  instructorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  semester: { type: String, enum: ['Fall', 'Spring', 'Summer'], required: true },
  academicYear: { type: String, required: true, match: /^\d{4}-\d{4}$/ },
  isActive: { type: Boolean, default: true },
  maxStudents: { type: Number, min: 1 },
  prerequisites: { type: String },
  syllabus: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Course', courseSchema); 