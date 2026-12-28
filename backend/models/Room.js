import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, unique: true, trim: true },
    building: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['lecture', 'lab'],
      default: 'lecture',
    },
    capacity: { type: Number, required: true, min: 1 },
    amenities: { type: [String], default: [] },
    isAccessible: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['available', 'maintenance', 'used'],
      default: 'available',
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

export const Room = mongoose.models.Room || mongoose.model('Room', roomSchema);
