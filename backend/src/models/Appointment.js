import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    advisorId: { type: String, required: true },
    advisorName: { type: String, required: true },
    slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'AppointmentSlot', required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    topic: { type: String, default: 'General advising' },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
    sessionId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Appointment', appointmentSchema);
