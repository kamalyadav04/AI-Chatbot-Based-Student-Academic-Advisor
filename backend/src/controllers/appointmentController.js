import { calendarAdapter } from '../services/lowcode/calendarAdapter.js';
import { getAppointments, cancelAppointment } from '../services/appointment/appointmentService.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getSlots = asyncHandler(async (req, res) => {
  const result = await calendarAdapter.listAvailability({
    advisorId: req.query.advisorId,
    date: req.query.date,
  });
  res.json(result);
});

export const bookSlot = asyncHandler(async (req, res) => {
  const { slotId, studentName, studentEmail, topic, sessionId } = req.body;
  if (!slotId || !studentName || !studentEmail) {
    return res.status(400).json({ error: 'slotId, studentName, and studentEmail are required' });
  }
  const result = await calendarAdapter.createBooking({
    slotId,
    studentName,
    studentEmail,
    topic,
    sessionId,
  });
  res.status(201).json(result);
});

export const listAppointments = asyncHandler(async (req, res) => {
  const appointments = await getAppointments({
    studentEmail: req.query.email,
    status: req.query.status,
  });
  res.json({ appointments });
});

export const cancel = asyncHandler(async (req, res) => {
  const appointment = await cancelAppointment(req.params.id);
  res.json({ message: 'Appointment cancelled', appointment });
});
