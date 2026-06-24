import dotenv from 'dotenv';
import AppointmentSlot from '../src/models/AppointmentSlot.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { seedSlots } from '../src/services/appointment/slotSeeder.js';

dotenv.config();

async function main() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/academic-advising';
  await connectDatabase(uri);
  await AppointmentSlot.deleteMany({});
  await seedSlots();
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
