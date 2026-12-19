import mongoose from 'mongoose';

const communityPostSchema = new mongoose.Schema(
  {
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, enum: ['interviewer', 'interviewee'], required: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    companyName: { type: String, required: true, trim: true, maxlength: 100 },
    interviewExperience: { type: String, default: '', maxlength: 4000 },
    questions: { type: [String], default: [] },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
    technology: { type: String, default: 'General', trim: true, maxlength: 100 },
    likes: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { versionKey: false }
);

const CommunityPost =
  mongoose.models.CommunityPost || mongoose.model('CommunityPost', communityPostSchema);
export default CommunityPost;
