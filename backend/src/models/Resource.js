const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  description: { type: String },
  type: { type: String, enum: ['document', 'video', 'link', 'image', 'other'], default: 'document' },
  fileUrl: { type: String },
  fileName: { type: String },
  fileSize: { type: Number },
  fileType: { type: String },
  externalUrl: { type: String },
  isPublic: { type: Boolean, default: true },
  downloadCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  tags: { type: [String], default: [] },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'archived', 'deleted'], default: 'active' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Resource', resourceSchema); 