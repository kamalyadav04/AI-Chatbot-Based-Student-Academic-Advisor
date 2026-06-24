import mongoose from 'mongoose';

const appointmentSlotSchema = new mongoose.Schema(
  {
    advisorId: { type: String, required: true, index: true },
    advisorName: { type: String, required: true },
    date: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    isBooked: { type: Boolean, default: false },
    location: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('AppointmentSlot', appointmentSlotSchema);
