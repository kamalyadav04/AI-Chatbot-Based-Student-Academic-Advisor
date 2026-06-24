/**
 * Low-code calendar adapter: simulates external calendar API for appointment slots.
 */
import { getAvailableSlots, bookAppointment } from '../appointment/appointmentService.js';

export const calendarAdapter = {
  name: 'calendar-simulator',

  async listAvailability(params) {
    const slots = await getAvailableSlots(params);
    return {
      provider: this.name,
      slots: slots.map((s) => ({
        id: s._id,
        advisorId: s.advisorId,
        advisorName: s.advisorName,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        location: s.location,
      })),
    };
  },

  async createBooking(payload) {
    const appointment = await bookAppointment(payload);
    return {
      provider: this.name,
      confirmationId: appointment._id,
      status: appointment.status,
      date: appointment.date,
      startTime: appointment.startTime,
    };
  },
};
