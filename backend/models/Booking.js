import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true },
    roomName: { type: String, required: true },
    courseId: { type: String, default: 'general_reservation' },
    course: { type: String, default: 'Room Reservation' },
    department: { type: String, default: 'General' },
    section: { type: String, default: 'Section A' },
    instructorId: { type: String, required: true, index: true },
    teacher: { type: String, default: 'Faculty' },
    day: { type: String, required: true },
    date: { type: String, required: true },
    timeSlot: { type: String, required: true },
    status: {
      type: String,
      enum: ['active', 'cancelled'],
      default: 'active',
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Booking =
  mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
