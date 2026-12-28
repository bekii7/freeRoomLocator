import axios from "axios";
import type {
  Booking,
  Course,
  CreateBookingPayload,
  Room,
  User,
} from "../libs/interface";

const normalizeApiUrl = (raw?: string): string => {
  const trimmed = (raw || "http://localhost:5000").trim().replace(/\/$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const baseServerUrl = normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL);

export const api = axios.create({
  baseURL: baseServerUrl,
  withCredentials: true,
});

export interface LoginResponse {
  message: string;
  user: User;
}

export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>("/auth/login", {
    email,
    password,
  });
  return response.data;
};

export const logout = async (): Promise<void> => {
  await api.post("/auth/logout");
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const response = await api.get<{ user: User | null }>("/auth/me");
    return response.data.user;
  } catch {
    return null;
  }
};

export const getRooms = async (params?: {
  building?: string;
  status?: string;
  amenity?: string;
  maxCapacity?: string;
  type?: string;
  date?: string;
  day?: string;
  timeSlot?: string;
}): Promise<Room[]> => {
  const response = await api.get<Room[]>("/rooms", { params });
  return response.data;
};

export const getCourses = async (): Promise<Course[]> => {
  const response = await api.get<Course[]>("/courses");
  return response.data;
};

export const getBookings = async (): Promise<Booking[]> => {
  const response = await api.get<Booking[]>("/bookings");
  return response.data;
};

export const createBooking = async (
  payload: CreateBookingPayload
): Promise<Booking> => {
  const response = await api.post<Booking>("/bookings", payload);
  return response.data;
};

export const cancelBooking = async (id: string): Promise<Booking> => {
  const response = await api.patch<Booking>(
    `/bookings/${encodeURIComponent(id)}`,
    {
      status: "cancelled",
    }
  );
  return response.data;
};
