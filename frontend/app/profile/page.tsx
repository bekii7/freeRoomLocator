"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { cancelBooking, getBookings, getCurrentUser, logout } from "../api/auth";
import LoginModal from "../components/LoginModal";
import CancelReservation from "../components/CancelReservation";
import type { Booking, RoomReservation, User } from "../libs/interface";
import {
  getLocalReservations,
  getLocalUser,
  removeLocalReservation,
  saveLocalUser,
} from "../libs/storage";

const mapBooking = (b: Booking): RoomReservation => ({
  id: b.id || b._id || "",
  roomId: b.roomId,
  course: b.course || b.courseId || "Room Reservation",
  department: b.department || "General",
  section: b.section || "Section A",
  time: b.timeSlot,
  room: b.roomName || b.roomId,
  date: b.date || b.day,
  day: b.day,
  teacher: b.teacher || b.instructorId || "Faculty",
  instructorId: b.instructorId,
});

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [reservations, setReservations] = useState<RoomReservation[]>([]);
  const [usingFallback, setUsingFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<RoomReservation | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const loadProfileData = async () => {
    setIsLoading(true);
    const serverUser = await getCurrentUser();
    const resolvedUser = serverUser || getLocalUser();
    setUser(resolvedUser);

    try {
      const bookings = await getBookings();
      const active = bookings
        .filter((b) => b.status !== "cancelled")
        .map(mapBooking);
      setReservations(active);
      setUsingFallback(false);
    } catch {
      setReservations(getLocalReservations());
      setUsingFallback(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Ignore if backend is offline
    }
    saveLocalUser(null);
    setUser(null);
  };

  const handleConfirmCancel = async (reservation: RoomReservation) => {
    setIsCancelling(true);
    setCancelError(null);
    try {
      if (usingFallback) {
        const updated = removeLocalReservation(reservation.id);
        setReservations(updated);
      } else {
        await cancelBooking(reservation.id);
        setReservations((prev) => prev.filter((r) => r.id !== reservation.id));
      }
      setSelectedReservation(null);
    } catch {
      setCancelError(
        "Failed to cancel reservation. You must be the owner or an admin."
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const myReservations = user
    ? reservations.filter(
        (r) =>
          user.role === "admin" ||
          r.instructorId === user.id ||
          r.teacher.toLowerCase() === user.name.toLowerCase()
      )
    : [];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-8 font-sans">
      <div className="min-h-[calc(100vh-4rem)] max-w-5xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col">
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/homepage"
              className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-lg shadow hover:bg-blue-50 transition"
            >
              &larr; Home
            </Link>
            <Link
              href="/reserves"
              className="bg-indigo-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-indigo-400 transition"
            >
              All Reservations
            </Link>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">User Profile</h1>
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowLogin(true)}
              className="bg-white text-indigo-700 font-semibold px-4 py-2 rounded-lg hover:bg-indigo-50 transition"
            >
              Sign In
            </button>
          )}
        </header>

        <main className="p-6 sm:p-8 flex-1 text-black">
          {isLoading ? (
            <p className="text-center text-gray-600 py-10">Loading profile...</p>
          ) : !user ? (
            <div className="text-center py-12 space-y-4">
              <p className="text-xl font-semibold text-gray-800">
                You are not signed in.
              </p>
              <p className="text-gray-600">
                Sign in to view your profile, reserve rooms, and manage your
                bookings.
              </p>
              <button
                type="button"
                onClick={() => setShowLogin(true)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg transition"
              >
                Sign In
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <section className="bg-indigo-50 border border-indigo-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs uppercase text-indigo-600 font-semibold">
                    Name
                  </p>
                  <p className="text-lg font-bold text-gray-900">{user.name}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-indigo-600 font-semibold">
                    Role
                  </p>
                  <p className="text-lg font-semibold capitalize text-gray-900">
                    {user.role}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-indigo-600 font-semibold">
                    Email
                  </p>
                  <p className="text-gray-800">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-indigo-600 font-semibold">
                    University ID
                  </p>
                  <p className="text-gray-800">{user.userId}</p>
                </div>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">
                  {user.role === "admin"
                    ? "All Active Reservations (Admin)"
                    : "My Active Reservations"}
                </h2>
                {myReservations.length === 0 ? (
                  <p className="text-gray-600">
                    No active reservations found for your account.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {myReservations.map((res) => (
                      <button
                        type="button"
                        key={res.id}
                        onClick={() => setSelectedReservation(res)}
                        className="text-left bg-white border border-blue-200 rounded-lg shadow p-4 hover:shadow-md transition cursor-pointer"
                      >
                        <h3 className="text-lg font-bold text-blue-800 mb-1">
                          {res.course}{" "}
                          <span className="text-blue-600">({res.section})</span>
                        </h3>
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Date:</span> {res.date}{" "}
                          &middot; {res.time}
                        </p>
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Room:</span> {res.room}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}
        </main>
      </div>

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            loadProfileData();
          }}
        />
      )}

      {selectedReservation && (
        <CancelReservation
          selectedReservation={selectedReservation}
          isCancelling={isCancelling}
          error={cancelError}
          handleCloseCancelDialog={() => {
            setSelectedReservation(null);
            setCancelError(null);
          }}
          onConfirmCancel={handleConfirmCancel}
        />
      )}
    </div>
  );
}
