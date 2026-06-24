import mongoose from 'mongoose';

const testLogSchema = new mongoose.Schema(
  {
    query: { type: String, required: true },
    expectedIntent: { type: String, required: true },
    detectedIntent: { type: String, required: true },
    passed: { type: Boolean, required: true },
    runAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model('TestLog', testLogSchema);
