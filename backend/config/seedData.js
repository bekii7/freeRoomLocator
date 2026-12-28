export const SEED_USERS = [
  {
    userId: 'UUR94206',
    name: 'Haileyesus Habtamu',
    email: 'haileyesus@unity.edu',
    passwordHash:
      'scrypt:unity_salt_1:3994aade70bc829afb40fa33e591cac3ec3f6ac91199535917f35347fbc59bef',
    role: 'student',
  },
  {
    userId: 'UUR87991',
    name: 'Dr. Almaz Bekele',
    email: 'almaz.bekele@unity.edu',
    passwordHash:
      'scrypt:unity_salt_2:9a17ae555cdaa5b9345ff728e1b83fea20f60305a744635cd0a243783ff1e993',
    role: 'faculty',
  },
  {
    userId: 'UUR55678',
    name: 'Samuel Desta',
    email: 'samuel.desta@unity.edu',
    passwordHash:
      'scrypt:unity_salt_3:565f38a06ffe8948ac5107175bcc5f365e49ebfa0834bcc876bafb15b7fa96cd',
    role: 'admin',
  },
];

export const SEED_ROOMS = [
  {
    roomId: 'C1',
    building: 'C',
    department: 'Economics',
    type: 'lecture',
    capacity: 50,
    amenities: ['Projector', 'Whiteboard', 'AC'],
    isAccessible: false,
    status: 'available',
  },
  {
    roomId: 'B2',
    building: 'B',
    department: 'Nursing',
    type: 'lab',
    capacity: 50,
    amenities: ['Projector', 'AC', 'Whiteboard'],
    isAccessible: false,
    status: 'maintenance',
  },
  {
    roomId: 'B4',
    building: 'B',
    department: 'Nursing',
    type: 'lab',
    capacity: 30,
    amenities: ['Whiteboard', 'AC'],
    isAccessible: true,
    status: 'available',
  },
  {
    roomId: 'D1',
    building: 'D',
    department: 'Accounting',
    type: 'lecture',
    capacity: 45,
    amenities: ['Projector', 'Whiteboard'],
    isAccessible: true,
    status: 'available',
  },
  {
    roomId: 'J3',
    building: 'J',
    department: 'Lecture Halls',
    type: 'lecture',
    capacity: 25,
    amenities: ['Smart Board', 'AC', 'Whiteboard'],
    isAccessible: false,
    status: 'maintenance',
  },
  {
    roomId: 'J7',
    building: 'J',
    department: 'Lecture Halls',
    type: 'lecture',
    capacity: 100,
    amenities: ['Projector', 'Audio System', 'Smart Board'],
    isAccessible: true,
    status: 'available',
  },
  {
    roomId: 'J8',
    building: 'J',
    department: 'Lecture Halls',
    type: 'lab',
    capacity: 35,
    amenities: ['Whiteboard'],
    isAccessible: true,
    status: 'available',
  },
];

export const SEED_COURSES = [
  {
    courseCode: 'MATH2032',
    courseName: 'Linear Algebra II',
    department: 'Mathematics',
    semester: '2025-2',
  },
  {
    courseCode: 'PHYS1010',
    courseName: 'General Physics I',
    department: 'Physics',
    semester: '2025-1',
  },
];

export async function seedDatabase({ User, Room, Course, Booking }, { onlyIfEmpty = true } = {}) {
  const existingRooms = await Room.countDocuments();
  const existingUsers = await User.countDocuments();

  if (onlyIfEmpty && (existingRooms > 0 || existingUsers > 0)) {
    return { seeded: false };
  }

  for (const user of SEED_USERS) {
    await User.updateOne({ email: user.email }, { $setOnInsert: user }, { upsert: true });
  }

  for (const room of SEED_ROOMS) {
    await Room.updateOne({ roomId: room.roomId }, { $setOnInsert: room }, { upsert: true });
  }

  const faculty = await User.findOne({ email: 'almaz.bekele@unity.edu' });
  const facultyId = faculty ? String(faculty._id) : '';

  for (const course of SEED_COURSES) {
    await Course.updateOne(
      { courseCode: course.courseCode },
      { $setOnInsert: { ...course, instructorId: facultyId } },
      { upsert: true }
    );
  }

  const existingBookings = await Booking.countDocuments();
  if (existingBookings === 0) {
    const roomC1 = await Room.findOne({ roomId: 'C1' });
    const mathCourse = await Course.findOne({ courseCode: 'MATH2032' });
    if (roomC1 && faculty) {
      await Booking.create({
        roomId: String(roomC1._id),
        roomName: `Block ${roomC1.building}, Room ${roomC1.roomId}`,
        courseId: mathCourse ? String(mathCourse._id) : 'general_reservation',
        course: mathCourse
          ? `${mathCourse.courseCode} ${mathCourse.courseName}`
          : 'MATH2032 Linear Algebra II',
        department: 'Mathematics',
        section: 'Section A',
        instructorId: String(faculty._id),
        teacher: faculty.name,
        day: 'Monday',
        date: 'Monday',
        timeSlot: '08:00-10:00',
        status: 'active',
      });
    }
  }

  return { seeded: true };
}
