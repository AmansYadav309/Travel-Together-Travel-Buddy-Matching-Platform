const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const messageSchema = new Schema({
    conversationId: {
        type: Schema.Types.ObjectId,
        ref: 'Conversation',
        required: true
    },
    sender: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    // For E2E encryption, you can store the ciphertext and IV
    ciphertext: String,
    iv: String,
    
    isEphemeral: {
        type: Boolean,
        default: false
    },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
