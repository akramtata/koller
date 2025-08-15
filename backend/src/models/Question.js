const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam', required: true },
  questionText: { type: String, required: true },
  type: { type: String, enum: [
    'multiple_choice',
    'single_choice',
    'true_false',
    'short_answer',
    'long_answer',
    'matching',
    'fill_blank',
    'file_upload'
  ], required: true },
  marks: { type: Number, required: true, min: 1 },
  options: { type: [mongoose.Schema.Types.Mixed] },
  correctAnswer: { type: mongoose.Schema.Types.Mixed },
  explanation: { type: String },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  category: { type: String },
  tags: { type: [String], default: [] },
  order: { type: Number, default: 0 },
  isRequired: { type: Boolean, default: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', questionSchema); 