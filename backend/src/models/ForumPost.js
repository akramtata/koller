const mongoose = require('mongoose');

const forumPostSchema = new mongoose.Schema({
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumTopic', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date },
  isEdited: { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false }
});

module.exports = mongoose.model('ForumPost', forumPostSchema); 