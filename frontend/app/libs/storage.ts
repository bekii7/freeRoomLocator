import {
  fallbackReservations,
  type RoomReservation,
  type User,
} from "./interface";

const RESERVATIONS_KEY = "frl_offline_reservations";
const USER_KEY = "frl_offline_user";

export const DEMO_ACCOUNTS: Array<{ user: User; password: string }> = [
  {
    user: {
      id: "user_almaz_bekele_2",
      userId: "UUR87991",
      name: "Dr. Almaz Bekele",
      email: "almaz.bekele@unity.edu",
      role: "faculty",
    },
    password: "faculty123",
  },
  {
    user: {
      id: "user_samuel_desta_3",
      userId: "UUR55678",
      name: "Samuel Desta",
      email: "samuel.desta@unity.edu",
      role: "admin",
    },
    password: "admin123",
  },
  {
    user: {
      id: "user_haileyesus_habtamu_1",
      userId: "UUR94206",
      name: "Haileyesus Habtamu",
      email: "haileyesus@unity.edu",
      role: "student",
    },
    password: "student123",
  },
];

export function getLocalReservations(): RoomReservation[] {
  if (typeof window === "undefined") return fallbackReservations;
  try {
    const raw = window.localStorage.getItem(RESERVATIONS_KEY);
    if (!raw) {
      window.localStorage.setItem(
        RESERVATIONS_KEY,
        JSON.stringify(fallbackReservations)
      );
      return fallbackReservations;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallbackReservations;
  } catch {
    return fallbackReservations;
  }
}

export function saveLocalReservations(items: RoomReservation[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function addLocalReservation(item: RoomReservation): RoomReservation[] {
  const next = [...getLocalReservations(), item];
  saveLocalReservations(next);
  return next;
}

export function removeLocalReservation(id: string): RoomReservation[] {
  const next = getLocalReservations().filter((r) => r.id !== id);
  saveLocalReservations(next);
  return next;
}

export function getLocalUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveLocalUser(user: User | null): void {
  if (typeof window === "undefined") return;
  try {
    if (user) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(USER_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function parseTimeToMinutes(raw: string): number | null {
  const match = raw
    .trim()
    .toUpperCase()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3];
  if (period) {
    if (period === "AM" && hours === 12) hours = 0;
    if (period === "PM" && hours !== 12) hours += 12;
  }
  return hours * 60 + minutes;
}

export function timeSlotsOverlap(slotA: string, slotB: string): boolean {
  if (!slotA || !slotB) return false;
  const partsA = slotA.split("-");
  const partsB = slotB.split("-");
  if (partsA.length !== 2 || partsB.length !== 2) {
    return slotA.trim().toLowerCase() === slotB.trim().toLowerCase();
  }
  const startA = parseTimeToMinutes(partsA[0]);
  const endA = parseTimeToMinutes(partsA[1]);
  const startB = parseTimeToMinutes(partsB[0]);
  const endB = parseTimeToMinutes(partsB[1]);
  if (startA === null || endA === null || startB === null || endB === null) {
    return slotA.trim().toLowerCase() === slotB.trim().toLowerCase();
  }
  return startA < endB && startB < endA;
}

export function reservationConflicts(
  res: RoomReservation,
  roomId: string,
  date: string,
  day: string,
  timeSlot: string
): boolean {
  if (!res.roomId || res.roomId !== roomId) return false;
  const isoRegex = /^\d{4}-\d{2}-\d{2}$/;
  const dateMatches = isoRegex.test(res.date)
    ? res.date === date
    : (res.day || res.date).toLowerCase() === day.toLowerCase();
  if (!dateMatches) return false;
  return timeSlotsOverlap(res.time, timeSlot);
}
