const mongoose = require('mongoose');

const ConversationSchema = new mongoose.Schema({
    members: [
        { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    ],
    lastMessage: { type: String }, // lưu tin nhắn gần nhất để hiển thị trong danh sách conversation

}, { timestamps: true });

module.exports = mongoose.model('Conversation', ConversationSchema);
