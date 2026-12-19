import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, unique: true, uppercase: true, trim: true },
    title: { type: String, default: 'Technical Interview', trim: true, maxlength: 160 },
    topic: { type: String, default: 'Full-Stack Development', trim: true, maxlength: 120 },
    interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    intervieweeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: ['scheduled', 'live', 'ended'], default: 'scheduled' },
    scheduledAt: { type: Date, default: Date.now },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

const Interview = mongoose.models.Interview || mongoose.model('Interview', interviewSchema);
export default Interview;
