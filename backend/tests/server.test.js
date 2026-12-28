import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bookingMatchesDateOrDay,
  isBookingConflict,
  parseTimeSlotRange,
  parseTimeToMinutes,
  timeSlotsOverlap,
} from '../utils/timeOverlap.js';
import {
  buildClearSessionCookie,
  buildSessionCookie,
  parseCookies,
  sanitizeUser,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from '../utils/auth.js';
import { SEED_COURSES, SEED_ROOMS, SEED_USERS } from '../config/seedData.js';

test('parseTimeToMinutes parses 12-hour and 24-hour formats', () => {
  assert.equal(parseTimeToMinutes('08:00'), 480);
  assert.equal(parseTimeToMinutes('14:30'), 870);
  assert.equal(parseTimeToMinutes('8:30 AM'), 510);
  assert.equal(parseTimeToMinutes('12:00 PM'), 720);
  assert.equal(parseTimeToMinutes('12:00 AM'), 0);
  assert.equal(parseTimeToMinutes('2:30 PM'), 870);
  assert.equal(parseTimeToMinutes('invalid'), null);
});

test('parseTimeSlotRange validates start < end', () => {
  assert.deepEqual(parseTimeSlotRange('8:30 AM-9:30 AM'), {
    start: 510,
    end: 570,
  });
  assert.deepEqual(parseTimeSlotRange('08:00-10:00'), {
    start: 480,
    end: 600,
  });
  assert.equal(parseTimeSlotRange('10:00-09:00'), null);
});

test('timeSlotsOverlap detects partial and full overlaps across formats', () => {
  assert.equal(timeSlotsOverlap('08:00-10:00', '8:30 AM-9:30 AM'), true);
  assert.equal(timeSlotsOverlap('8:30 AM-10:30 AM', '9:30 AM-10:30 AM'), true);
  assert.equal(timeSlotsOverlap('8:30 AM-9:30 AM', '9:30 AM-10:30 AM'), false);
  assert.equal(timeSlotsOverlap('1:30 PM-2:30 PM', '08:00-10:00'), false);
});

test('isBookingConflict checks status, roomId, date/day, and overlap', () => {
  const activeBooking = {
    roomId: 'room_c1_economics',
    day: 'Monday',
    date: 'Monday',
    timeSlot: '08:00-10:00',
    status: 'active',
  };

  assert.equal(
    isBookingConflict(activeBooking, {
      roomId: 'room_c1_economics',
      date: '2026-12-28',
      day: 'Monday',
      timeSlot: '8:30 AM-9:30 AM',
    }),
    true
  );

  assert.equal(
    isBookingConflict(activeBooking, {
      roomId: 'room_c1_economics',
      date: '2026-12-29',
      day: 'Tuesday',
      timeSlot: '8:30 AM-9:30 AM',
    }),
    false
  );

  assert.equal(
    isBookingConflict(
      { ...activeBooking, status: 'cancelled' },
      {
        roomId: 'room_c1_economics',
        date: '2026-12-28',
        day: 'Monday',
        timeSlot: '8:30 AM-9:30 AM',
      }
    ),
    false
  );
});

test('bookingMatchesDateOrDay matches exact ISO date when booking has ISO date', () => {
  const datedBooking = { date: '2026-12-28', day: 'Monday' };
  assert.equal(bookingMatchesDateOrDay(datedBooking, '2026-12-28', 'Monday'), true);
  assert.equal(bookingMatchesDateOrDay(datedBooking, '2027-01-04', 'Monday'), false);
});

test('seed users verify with verifyPassword and sanitizeUser strips passwordHash', async () => {
  const faculty = SEED_USERS.find((u) => u.email === 'almaz.bekele@unity.edu');
  assert.ok(faculty, 'faculty seed user should exist');

  assert.equal(await verifyPassword('faculty123', faculty.passwordHash), true);
  assert.equal(await verifyPassword('wrongpass', faculty.passwordHash), false);

  const safe = sanitizeUser({ _id: '123', ...faculty });
  assert.equal('passwordHash' in safe, false);
  assert.equal(safe.id, '123');
  assert.equal(safe.email, 'almaz.bekele@unity.edu');
});

test('seed data includes rooms across all 4 buildings and courses', () => {
  const buildings = new Set(SEED_ROOMS.map((r) => r.building));
  assert.deepEqual([...buildings].sort(), ['B', 'C', 'D', 'J']);
  assert.ok(SEED_COURSES.length >= 2);
});

test('session token signing, verification, and cookie helpers work', () => {
  const token = signSessionToken(
    { id: 'u1', email: 'test@unity.edu', role: 'faculty' },
    'test-secret'
  );
  const payload = verifySessionToken(token, 'test-secret');
  assert.equal(payload.id, 'u1');
  assert.equal(payload.role, 'faculty');
  assert.equal(verifySessionToken(token, 'wrong-secret'), null);

  const cookie = buildSessionCookie(token, { crossSite: false });
  const parsed = parseCookies(cookie.split(';')[0]);
  assert.equal(parsed.frl_session, token);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(buildClearSessionCookie({ crossSite: false }), /Max-Age=0/);

  const prodCookie = buildSessionCookie(token, { crossSite: true });
  assert.match(prodCookie, /SameSite=None; Secure/);
  assert.match(
    buildClearSessionCookie({ crossSite: true }),
    /SameSite=None; Secure; Max-Age=0/
  );
});
