import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true, unique: true, trim: true },
    courseName: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    instructorId: { type: String, default: '' },
    semester: { type: String, default: '' },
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

export const Course =
  mongoose.models.Course || mongoose.model('Course', courseSchema);
