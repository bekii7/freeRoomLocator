import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { seedDatabase } from './config/seedData.js';
import { User } from './models/User.js';
import { Room } from './models/Room.js';
import { Course } from './models/Course.js';
import { Booking } from './models/Booking.js';

dotenv.config();

async function run() {
  try {
    await connectDB();
    await seedDatabase({ User, Room, Course, Booking }, { onlyIfEmpty: false });
    const [users, rooms, courses, bookings] = await Promise.all([
      User.countDocuments(),
      Room.countDocuments(),
      Course.countDocuments(),
      Booking.countDocuments(),
    ]);
    console.log(
      `Seed complete — Users: ${users}, Rooms: ${rooms}, Courses: ${courses}, Bookings: ${bookings}`
    );
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
