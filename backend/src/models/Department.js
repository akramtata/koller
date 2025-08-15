const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  code: { type: String, required: true, unique: true },
  headId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  establishedYear: { type: Number, min: 1900, max: new Date().getFullYear() },
}, {
  timestamps: true
});

module.exports = mongoose.model('Department', departmentSchema); 