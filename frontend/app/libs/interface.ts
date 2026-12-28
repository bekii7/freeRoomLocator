export type RoomType = "lecture" | "lab";

export type RoomStatus = "available" | "maintenance" | "used";

export interface User {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: "student" | "faculty" | "admin" | string;
}

export interface Course {
  id: string;
  _id?: string;
  courseCode: string;
  courseName: string;
  department: string;
  instructorId?: string;
  semester?: string;
}

export interface Room {
  id: string;
  _id?: string;
  roomId: string;
  building: string;
  department: string;
  type?: RoomType;
  capacity: number;
  amenities: string[];
  isAccessible?: boolean;
  status: RoomStatus;
}

export interface Booking {
  id: string;
  _id?: string;
  courseId?: string;
  course?: string;
  department?: string;
  section?: string;
  roomId: string;
  roomName?: string;
  instructorId?: string;
  teacher?: string;
  day: string;
  date?: string;
  timeSlot: string;
  status: "active" | "cancelled";
}

export interface RoomReservation {
  id: string;
  roomId?: string;
  course: string;
  department: string;
  section: string;
  time: string;
  room: string;
  date: string;
  day?: string;
  teacher: string;
  instructorId?: string;
}

export interface CreateBookingPayload {
  roomId: string;
  roomName: string;
  courseId?: string;
  course?: string;
  department?: string;
  section?: string;
  teacher?: string;
  day: string;
  date: string;
  timeSlot: string;
}

export interface RoomFilterState {
  selectedDate: Date;
  periods: number;
  timeSlot: string;
  feature: string;
  maxCapacity: string;
}

export const fallbackRooms: Room[] = [
  {
    id: "room_c1_economics",
    roomId: "C1",
    building: "C",
    department: "Economics",
    type: "lecture",
    capacity: 50,
    amenities: ["Projector", "Whiteboard", "AC"],
    isAccessible: false,
    status: "available",
  },
  {
    id: "room_b4_nursing",
    roomId: "B4",
    building: "B",
    department: "Nursing",
    type: "lab",
    capacity: 30,
    amenities: ["Whiteboard", "AC"],
    isAccessible: true,
    status: "available",
  },
  {
    id: "room_d1_accounting",
    roomId: "D1",
    building: "D",
    department: "Accounting",
    type: "lecture",
    capacity: 45,
    amenities: ["Projector", "Whiteboard"],
    isAccessible: true,
    status: "available",
  },
  {
    id: "room_j7_lecture",
    roomId: "J7",
    building: "J",
    department: "Lecture Halls",
    type: "lecture",
    capacity: 100,
    amenities: ["Projector", "Audio System", "Smart Board"],
    isAccessible: true,
    status: "available",
  },
  {
    id: "room_j8_lab",
    roomId: "J8",
    building: "J",
    department: "Lecture Halls",
    type: "lab",
    capacity: 35,
    amenities: ["Whiteboard"],
    isAccessible: true,
    status: "available",
  },
];

export const fallbackCourses: Course[] = [
  {
    id: "course_math2032_1",
    courseCode: "MATH2032",
    courseName: "Linear Algebra II",
    department: "Mathematics",
    instructorId: "user_almaz_bekele_2",
    semester: "2025-2",
  },
  {
    id: "course_phys1010_2",
    courseCode: "PHYS1010",
    courseName: "General Physics I",
    department: "Physics",
    instructorId: "user_almaz_bekele_2",
    semester: "2025-1",
  },
];

export const fallbackReservations: RoomReservation[] = [
  {
    id: "res002",
    roomId: "room_c1_economics",
    course: "MATH205 Calculus II",
    department: "Mathematics",
    section: "Section A",
    time: "2:00 PM-3:30 PM",
    room: "Block C, Room C1",
    date: "Monday",
    day: "Monday",
    teacher: "Dr. Almaz Bekele",
    instructorId: "user_almaz_bekele_2",
  },
  {
    id: "res003",
    roomId: "room_d1_accounting",
    course: "HIST102 World Civilizations II",
    department: "History",
    section: "Section 3",
    time: "9:00 AM-10:30 AM",
    room: "Block D, Room D1",
    date: "Tuesday",
    day: "Tuesday",
    teacher: "Samuel Desta",
    instructorId: "user_samuel_desta_3",
  },
];
