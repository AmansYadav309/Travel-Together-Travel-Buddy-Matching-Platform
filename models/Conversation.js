const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const conversationSchema = new Schema({
    participants: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }],
    isGroup: {
        type: Boolean,
        default: false
    },
    groupName: {
        type: String,
        trim: true
    },
    lastMessage: {
        type: String,
        default: "No messages yet"
    },
}, { timestamps: true });

module.exports = mongoose.model('Conversation', conversationSchema);
