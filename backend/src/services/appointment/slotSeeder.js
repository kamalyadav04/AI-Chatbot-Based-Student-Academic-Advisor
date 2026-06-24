import AppointmentSlot from '../../models/AppointmentSlot.js';
import { getScheduling } from '../../config/appConfig.js';

/**
 * Auto-seed appointment slots from config.json if none exist.
 * Edit backend/data/config.json to change advisors, times, location, or days-ahead.
 */
export async function ensureSlotsSeeded() {
  const count = await AppointmentSlot.countDocuments();
  if (count > 0) return;
  await seedSlots();
}

export async function seedSlots() {
  const { advisors, timeSlots, location, daysAhead, skipWeekends } = getScheduling();

  const slots = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let day = 1; day <= daysAhead; day++) {
    const date = new Date(today);
    date.setDate(date.getDate() + day);
    if (skipWeekends && (date.getDay() === 0 || date.getDay() === 6)) continue;

    for (const advisor of advisors) {
      for (const time of timeSlots) {
        slots.push({
          advisorId: advisor.id,
          advisorName: advisor.name,
          date,
          startTime: time.start,
          endTime: time.end,
          isBooked: false,
          location,
        });
      }
    }
  }

  await AppointmentSlot.insertMany(slots);
  console.log(`Seeded ${slots.length} appointment slots`);
  return slots.length;
}
