const mongoose = require('mongoose');

const forumInteractionSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'ForumPost', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['like', 'flag', 'comment'], required: true },
  createdAt: { type: Date, default: Date.now }
});

forumInteractionSchema.index({ postId: 1, userId: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('ForumInteraction', forumInteractionSchema); 