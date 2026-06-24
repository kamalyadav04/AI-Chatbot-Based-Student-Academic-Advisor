import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    intent: { type: String, default: 'general' },
    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'], default: 'neutral' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

const chatSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: 'anonymous' },
    userProfile: {
      interests: [String],
      skills: [String],
      pastCourses: [String],
      degree: String,
    },
    messages: [messageSchema],
    lastIntent: { type: String, default: 'general' },
  },
  { timestamps: true }
);

export default mongoose.model('ChatSession', chatSessionSchema);
