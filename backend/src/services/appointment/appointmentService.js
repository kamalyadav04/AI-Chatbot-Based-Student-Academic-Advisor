import Appointment from '../../models/Appointment.js';
import AppointmentSlot from '../../models/AppointmentSlot.js';

export async function getAvailableSlots(filters = {}) {
  const query = { isBooked: false, date: { $gte: new Date() } };
  if (filters.advisorId) query.advisorId = filters.advisorId;
  if (filters.date) {
    const d = new Date(filters.date);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    query.date = { $gte: d, $lt: next };
  }

  return AppointmentSlot.find(query).sort({ date: 1, startTime: 1 }).lean();
}

export async function bookAppointment(bookingData) {
  const { slotId, studentName, studentEmail, topic, sessionId } = bookingData;

  const slot = await AppointmentSlot.findById(slotId);
  if (!slot) throw new Error('Slot not found');
  if (slot.isBooked) throw new Error('Slot is no longer available');

  slot.isBooked = true;
  await slot.save();

  const appointment = await Appointment.create({
    studentName,
    studentEmail,
    advisorId: slot.advisorId,
    advisorName: slot.advisorName,
    slotId: slot._id,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    topic: topic || 'General advising',
    status: 'confirmed',
    sessionId,
  });

  return appointment;
}

export async function getAppointments(filters = {}) {
  const query = {};
  if (filters.studentEmail) query.studentEmail = filters.studentEmail;
  if (filters.status) query.status = filters.status;
  return Appointment.find(query).sort({ date: -1 }).lean();
}

export async function cancelAppointment(appointmentId) {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) throw new Error('Appointment not found');

  appointment.status = 'cancelled';
  await appointment.save();

  await AppointmentSlot.findByIdAndUpdate(appointment.slotId, { isBooked: false });
  return appointment;
}
