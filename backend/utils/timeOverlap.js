/**
 * Parses a time string like "8:30 AM", "08:00", "2:30 PM", or "14:00"
 * into minutes since midnight. Returns null if unparseable.
 */
export function parseTimeToMinutes(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toUpperCase();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3];

  if (Number.isNaN(hours) || Number.isNaN(minutes) || minutes < 0 || minutes > 59) {
    return null;
  }

  if (period) {
    if (hours < 1 || hours > 12) return null;
    if (period === 'AM' && hours === 12) hours = 0;
    if (period === 'PM' && hours !== 12) hours += 12;
  } else if (hours < 0 || hours > 23) {
    return null;
  }

  return hours * 60 + minutes;
}

/**
 * Parses a time range like "8:30 AM-10:30 AM" or "08:00-10:00".
 * Returns { start, end } in minutes since midnight, or null.
 */
export function parseTimeSlotRange(timeSlot) {
  if (!timeSlot || typeof timeSlot !== 'string') return null;
  const parts = timeSlot.split('-');
  if (parts.length !== 2) return null;

  const start = parseTimeToMinutes(parts[0]);
  const end = parseTimeToMinutes(parts[1]);
  if (start === null || end === null || end <= start) return null;

  return { start, end };
}

/**
 * Returns true if two time slots overlap (or match verbatim if unparseable).
 */
export function timeSlotsOverlap(slotA, slotB) {
  if (!slotA || !slotB) return false;
  const rangeA = parseTimeSlotRange(slotA);
  const rangeB = parseTimeSlotRange(slotB);

  if (!rangeA || !rangeB) {
    return slotA.trim().toLowerCase() === slotB.trim().toLowerCase();
  }

  return rangeA.start < rangeB.end && rangeB.start < rangeA.end;
}

/**
 * Returns true if a booking matches the requested date or day-of-week.
 * - If both sides have an ISO date ("YYYY-MM-DD"), they must match exactly.
 * - Otherwise (e.g. recurring weekday booking like "Monday"), compare day names.
 */
export function bookingMatchesDateOrDay(booking, date, day) {
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
  const bookingDate = booking.date || '';
  const bookingDay = booking.day || '';

  if (date && isoRegex.test(bookingDate)) {
    return bookingDate === date;
  }

  if (day && bookingDay) {
    return bookingDay.trim().toLowerCase() === day.trim().toLowerCase();
  }

  if (date && bookingDate) {
    return bookingDate.trim().toLowerCase() === date.trim().toLowerCase();
  }

  return false;
}

/**
 * Returns true if an existing booking conflicts with (roomId, date, day, timeSlot).
 */
export function isBookingConflict(booking, { roomId, date, day, timeSlot }) {
  if (!booking || booking.status !== 'active') return false;
  if (booking.roomId !== roomId) return false;
  if (!bookingMatchesDateOrDay(booking, date, day)) return false;
  return timeSlotsOverlap(booking.timeSlot, timeSlot);
}
