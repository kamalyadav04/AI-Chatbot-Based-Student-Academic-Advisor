import mongoose from 'mongoose';

const interactionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, index: true },
    query: { type: String, required: true },
    intent: { type: String, required: true, index: true },
    responsePreview: { type: String },
    sentiment: { type: String, enum: ['positive', 'neutral', 'negative'], default: 'neutral' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model('Interaction', interactionSchema);
