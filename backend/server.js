import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { seedDatabase } from './config/seedData.js';
import { User } from './models/User.js';
import { Room } from './models/Room.js';
import { Course } from './models/Course.js';
import { Booking } from './models/Booking.js';
import { isBookingConflict } from './utils/timeOverlap.js';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  getSessionFromRequest,
  sanitizeUser,
  signSessionToken,
  verifyPassword,
} from './utils/auth.js';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 5000;
const normalizeOrigin = (value) => {
  const trimmed = value.trim().replace(/\/$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  })
);
app.use(express.json());

const requireAuth = (req, res, next) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.user = session;
  next();
};

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.get('/rooms', async (req, res) => {
  try {
    const { building, status, amenity, maxCapacity, type, date, day, timeSlot } =
      req.query;

    const query = {};
    if (building && building !== 'Any') {
      query.building = new RegExp(`^${String(building).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
    if (status) {
      query.status = String(status).toLowerCase();
    }
    if (type) {
      query.type = String(type).toLowerCase();
    }
    if (maxCapacity) {
      const cap = Number(maxCapacity);
      if (!Number.isNaN(cap) && cap > 0) {
        query.capacity = { $lte: cap };
      }
    }

    let rooms = (await Room.find(query).sort({ building: 1, roomId: 1 })).map((r) =>
      r.toJSON()
    );

    if (amenity && amenity !== 'Any Features') {
      const target = String(amenity).toLowerCase();
      rooms = rooms.filter(
        (r) =>
          Array.isArray(r.amenities) &&
          r.amenities.some((a) => String(a).toLowerCase() === target)
      );
    }

    if (timeSlot && (date || day)) {
      const activeBookings = (await Booking.find({ status: 'active' })).map((b) =>
        b.toJSON()
      );

      rooms = rooms.filter((room) => {
        const booked = activeBookings.some((b) =>
          isBookingConflict(b, {
            roomId: room.id,
            date: date ? String(date) : '',
            day: day ? String(day) : '',
            timeSlot: String(timeSlot),
          })
        );
        return !booked;
      });
    }

    res.json(rooms);
  } catch (error) {
    console.error('Error fetching rooms:', error.message);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

app.post('/auth/register', async (req, res) => {
  const { userId, name, email, password, role } = req.body || {};
  if (!userId || !name || !email || !password) {
    return res
      .status(400)
      .json({ message: 'userId, name, email, and password are required' });
  }

  try {
    const existing = await User.findOne({
      $or: [
        { email: String(email).trim().toLowerCase() },
        { userId: String(userId).trim() },
      ],
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'A user with that email or userId already exists' });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const created = await User.create({
      userId: String(userId).trim(),
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash,
      role: ['student', 'faculty', 'admin'].includes(role) ? role : 'student',
    });

    const safeUser = created.toJSON();
    const token = signSessionToken({
      id: safeUser.id,
      userId: safeUser.userId,
      name: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
    });

    res.setHeader('Set-Cookie', buildSessionCookie(token));
    res.status(201).json({ message: 'Registration successful', user: safeUser });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

const handleLogin = async (req, res) => {
  const { email, username, password } = req.body || {};
  const identifier = (email || username || '').trim();

  if (!identifier || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({
      $or: [
        { email: identifier.toLowerCase() },
        { userId: new RegExp(`^${identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      ],
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await verifyPassword(password, user.passwordHash, bcrypt.compare);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const safeUser = sanitizeUser(user.toObject());
    const token = signSessionToken({
      id: String(safeUser.id),
      userId: safeUser.userId,
      name: safeUser.name,
      email: safeUser.email,
      role: safeUser.role,
    });

    res.setHeader('Set-Cookie', buildSessionCookie(token));
    res.json({
      message: 'Login successful',
      user: safeUser,
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

app.post('/auth/login', handleLogin);
app.post('/login', handleLogin);

app.post('/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', buildClearSessionCookie());
  res.json({ message: 'Logged out' });
});

app.get('/auth/me', (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({ user: null });
  }
  const { exp, ...user } = session;
  res.json({ user });
});

app.get('/users', async (_req, res) => {
  try {
    const users = await User.find().sort({ name: 1 });
    res.json(users.map((u) => u.toJSON()));
  } catch (err) {
    console.error('Error fetching users:', err.message);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

app.get('/courses', async (_req, res) => {
  try {
    const courses = await Course.find().sort({ courseCode: 1 });
    res.json(courses.map((c) => c.toJSON()));
  } catch (error) {
    console.error('Error fetching courses:', error.message);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

app.get('/bookings', async (_req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings.map((b) => b.toJSON()));
  } catch (error) {
    console.error('Error fetching bookings:', error.message);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

app.post('/bookings', requireAuth, async (req, res) => {
  const {
    roomId,
    roomName,
    courseId,
    course,
    department,
    section,
    teacher,
    day,
    date,
    timeSlot,
  } = req.body || {};

  if (!roomId || !timeSlot || (!day && !date)) {
    return res
      .status(400)
      .json({ error: 'roomId, day or date, and timeSlot are required' });
  }

  try {
    const existing = (await Booking.find({ roomId, status: 'active' })).map((b) =>
      b.toJSON()
    );

    const hasConflict = existing.some((b) =>
      isBookingConflict(b, { roomId, date, day, timeSlot })
    );

    if (hasConflict) {
      return res
        .status(409)
        .json({ error: 'Room is already booked for an overlapping time slot' });
    }

    const created = await Booking.create({
      roomId,
      roomName: roomName || roomId,
      courseId: courseId || 'general_reservation',
      course: course || 'Room Reservation',
      department: department || 'General',
      section: section || 'Section A',
      instructorId: req.user.id,
      teacher: teacher || req.user.name,
      day: day || date,
      date: date || day,
      timeSlot,
      status: 'active',
    });

    res.status(201).json(created.toJSON());
  } catch (error) {
    console.error('Error creating booking:', error.message);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

app.patch('/bookings/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const existing = await Booking.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (
      req.user.role !== 'admin' &&
      existing.instructorId &&
      existing.instructorId !== req.user.id
    ) {
      return res.status(403).json({
        error: 'Only the reservation owner or an admin can modify this booking',
      });
    }

    const allowedUpdates = {};
    if (req.body.status && ['active', 'cancelled'].includes(req.body.status)) {
      allowedUpdates.status = req.body.status;
    }

    const updated = await Booking.findByIdAndUpdate(id, allowedUpdates, {
      new: true,
    });
    res.json(updated.toJSON());
  } catch (error) {
    console.error('Error updating booking:', error.message);
    res.status(500).json({ error: 'Failed to update booking' });
  }
});

app.delete('/bookings/:id', requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const existing = await Booking.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (
      req.user.role !== 'admin' &&
      existing.instructorId &&
      existing.instructorId !== req.user.id
    ) {
      return res.status(403).json({
        error: 'Only the reservation owner or an admin can delete this booking',
      });
    }

    await Booking.findByIdAndDelete(id);
    res.status(204).send();
  } catch (error) {
    console.error('Error deleting booking:', error.message);
    res.status(500).json({ error: 'Failed to delete booking' });
  }
});

async function startServer() {
  try {
    await connectDB();
    if (process.env.AUTO_SEED !== 'false') {
      const result = await seedDatabase({ User, Room, Course, Booking });
      if (result.seeded) {
        console.log('Seeded initial users, rooms, courses, and sample booking.');
      }
    }
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    console.error(
      'Make sure MongoDB is running or set MONGO_URI in backend/.env'
    );
    process.exit(1);
  }
}

startServer();
