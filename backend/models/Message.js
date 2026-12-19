import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, uppercase: true, trim: true, index: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true, trim: true },
    senderRole: { type: String, enum: ['interviewer', 'interviewee'], required: true },
    messageType: { type: String, enum: ['text', 'image'], default: 'text' },
    text: { type: String, default: '', maxlength: 3000 },
    imageUrl: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
export default Message;
