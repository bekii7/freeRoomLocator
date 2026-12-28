"use client";

import React, { useState } from "react";
import type { Course, Room, User } from "../libs/interface";

export interface ReserveFormValues {
  courseId: string;
  course: string;
  department: string;
  section: string;
  teacher: string;
}

interface ReserveModalProps {
  room: Room;
  dateStr: string;
  timeSlot: string;
  courses: Course[];
  currentUser: User | null;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (values: ReserveFormValues) => Promise<void> | void;
}

const ReserveModal: React.FC<ReserveModalProps> = ({
  room,
  dateStr,
  timeSlot,
  courses,
  currentUser,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState(
    courses[0]?.id || "custom"
  );
  const [customCourse, setCustomCourse] = useState("");
  const [section, setSection] = useState("Section A");
  const [teacher, setTeacher] = useState(currentUser?.name || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchedCourse = courses.find((c) => c.id === selectedCourseId);
    const courseLabel = matchedCourse
      ? `${matchedCourse.courseCode} ${matchedCourse.courseName}`
      : customCourse.trim() || "Room Reservation";

    await onSubmit({
      courseId: matchedCourse ? matchedCourse.id : "general_reservation",
      course: courseLabel,
      department: matchedCourse?.department || room.department,
      section: section.trim() || "Section A",
      teacher: teacher.trim() || currentUser?.name || "Faculty",
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-dialog-title"
      className="fixed inset-0 bg-gray-700 bg-opacity-75 flex items-center justify-center p-4 z-50"
    >
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md text-black">
        <div className="flex items-center justify-between mb-3">
          <h3
            id="reserve-dialog-title"
            className="text-2xl font-bold text-gray-900"
          >
            Reserve Room {room.roomId}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-gray-500 hover:text-gray-800 text-xl font-bold px-2"
            aria-label="Close reserve modal"
          >
            &times;
          </button>
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 mb-4 text-sm text-indigo-950 space-y-1">
          <p>
            <span className="font-semibold">Location:</span> Block{" "}
            {room.building}, Room {room.roomId} ({room.department})
          </p>
          <p>
            <span className="font-semibold">Date:</span> {dateStr}
          </p>
          <p>
            <span className="font-semibold">Time:</span> {timeSlot}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reserve-course"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Course
            </label>
            <select
              id="reserve-course"
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.courseCode} — {c.courseName}
                </option>
              ))}
              <option value="custom">Other / Custom Event</option>
            </select>
          </div>

          {selectedCourseId === "custom" && (
            <div>
              <label
                htmlFor="reserve-custom-course"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Course or Event Title
              </label>
              <input
                id="reserve-custom-course"
                type="text"
                required
                value={customCourse}
                onChange={(e) => setCustomCourse(e.target.value)}
                placeholder="e.g. CS201 Data Structures"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="reserve-section"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Section
            </label>
            <input
              id="reserve-section"
              type="text"
              required
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="Section A"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="reserve-teacher"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Instructor
            </label>
            <input
              id="reserve-teacher"
              type="text"
              required
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
              placeholder="Dr. Almaz Bekele"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold transition-colors"
            >
              {isSubmitting ? "Reserving..." : "Confirm Reservation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReserveModal;
