import mongoose from 'mongoose';

const aiMessageItemSchema = new mongoose.Schema(
  {
    sender: { type: String, enum: ['user', 'assistant'], required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const aiConversationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, enum: ['interviewer', 'interviewee'], required: true },
    interviewId: { type: String, required: true, trim: true, index: true },
    messages: { type: [aiMessageItemSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

aiConversationSchema.index({ userId: 1, role: 1, interviewId: 1 }, { unique: true });

const AIConversation =
  mongoose.models.AIConversation || mongoose.model('AIConversation', aiConversationSchema);
export default AIConversation;
