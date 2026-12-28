"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import CancelReservation from "../components/CancelReservation";
import LoginModal from "../components/LoginModal";
import { cancelBooking, getBookings, getCurrentUser } from "../api/auth";
import type { Booking, RoomReservation, User } from "../libs/interface";
import {
  getLocalReservations,
  getLocalUser,
  removeLocalReservation,
} from "../libs/storage";

const mapBookingToReservation = (booking: Booking): RoomReservation => ({
  id: booking.id || booking._id || "",
  roomId: booking.roomId,
  course: booking.course || booking.courseId || "Room Reservation",
  department: booking.department || "General",
  section: booking.section || "Section A",
  time: booking.timeSlot,
  room: booking.roomName || booking.roomId,
  date: booking.date || booking.day,
  day: booking.day,
  teacher: booking.teacher || booking.instructorId || "Faculty",
  instructorId: booking.instructorId,
});

const ReservedRoomsPage = () => {
  const [reservations, setReservations] = useState<RoomReservation[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedReservation, setSelectedReservation] =
    useState<RoomReservation | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadBookings = async () => {
      const serverUser = await getCurrentUser();
      if (active) {
        setCurrentUser(serverUser || getLocalUser());
      }

      try {
        const bookings = await getBookings();
        if (!active) return;
        const activeBookings = bookings
          .filter((b) => b.status !== "cancelled")
          .map(mapBookingToReservation);
        setReservations(activeBookings);
        setUsingFallback(false);
      } catch {
        if (!active) return;
        setReservations(getLocalReservations());
        setUsingFallback(true);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadBookings();
    return () => {
      active = false;
    };
  }, []);

  const handleOpenCancelDialog = (reservation: RoomReservation) => {
    setCancelError(null);
    if (!currentUser) {
      setSelectedReservation(reservation);
      setShowLoginModal(true);
      return;
    }
    setSelectedReservation(reservation);
    setShowCancelDialog(true);
  };

  const handleCloseCancelDialog = () => {
    setShowCancelDialog(false);
    setSelectedReservation(null);
    setCancelError(null);
  };

  const handleConfirmCancel = async (reservation: RoomReservation) => {
    setIsCancelling(true);
    setCancelError(null);
    try {
      if (usingFallback) {
        if (
          currentUser &&
          currentUser.role !== "admin" &&
          reservation.instructorId &&
          reservation.instructorId !== currentUser.id
        ) {
          setCancelError(
            "Only the reservation owner or an admin can cancel this booking."
          );
          return;
        }
        const updated = removeLocalReservation(reservation.id);
        setReservations(updated);
      } else {
        await cancelBooking(reservation.id);
        setReservations((prev) => prev.filter((r) => r.id !== reservation.id));
      }
      handleCloseCancelDialog();
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setCancelError(String(err.response.data.error));
      } else {
        setCancelError("Failed to cancel reservation. Please try again.");
      }
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 sm:p-8 font-sans">
      <div className="min-h-[calc(100vh-4rem)] max-w-6xl mx-auto bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col">
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 sm:p-8 text-white flex flex-wrap items-center gap-4">
          <Link
            href="/homepage"
            className="bg-white text-blue-700 font-semibold px-4 py-2 rounded-lg shadow hover:bg-blue-50 transition shrink-0"
          >
            &larr; Back
          </Link>
          <div className="flex flex-col items-center justify-center flex-1 text-center">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              Reserved Rooms
            </h1>
            <p className="text-blue-100 text-lg sm:text-xl">
              View and manage current room reservations
            </p>
          </div>
          {currentUser ? (
            <Link
              href="/profile"
              className="bg-indigo-500 hover:bg-indigo-400 text-white font-semibold px-4 py-2 rounded-lg transition shrink-0"
            >
              {currentUser.name}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="bg-indigo-900 hover:bg-indigo-800 text-white font-semibold px-4 py-2 rounded-lg transition shrink-0 cursor-pointer"
            >
              Sign In
            </button>
          )}
        </header>

        <main className="p-6 sm:p-8 flex-1">
          {usingFallback && (
            <p className="mb-6 text-sm text-amber-800 bg-amber-100 border border-amber-300 rounded-lg px-4 py-2">
              Backend server is unreachable — showing browser-saved
              reservations.
            </p>
          )}

          {isLoading ? (
            <div className="text-center py-10 text-gray-600 text-lg">
              Loading reservations...
            </div>
          ) : reservations.length === 0 ? (
            <div className="text-center py-10 text-gray-600 text-lg">
              No rooms currently reserved.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reservations.map((reservation) => (
                <button
                  type="button"
                  key={reservation.id}
                  className="text-left bg-white border border-blue-200 rounded-lg shadow-lg p-5 transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl cursor-pointer"
                  onClick={() => handleOpenCancelDialog(reservation)}
                >
                  <h3 className="text-xl font-bold text-blue-800 mb-2">
                    {reservation.course}{" "}
                    <span className="text-blue-600">
                      ({reservation.section})
                    </span>
                  </h3>
                  <p className="text-gray-700 text-sm mb-1">
                    <span className="font-semibold">Department:</span>{" "}
                    {reservation.department}
                  </p>
                  <p className="text-gray-700 text-sm mb-1">
                    <span className="font-semibold">Instructor:</span>{" "}
                    {reservation.teacher}
                  </p>
                  <p className="text-gray-700 text-sm mb-1">
                    <span className="font-semibold">Date:</span>{" "}
                    {reservation.date}
                  </p>
                  <p className="text-gray-700 text-sm mb-1">
                    <span className="font-semibold">Time:</span>{" "}
                    {reservation.time}
                  </p>
                  <p className="text-gray-700 text-sm">
                    <span className="font-semibold">Room:</span>{" "}
                    {reservation.room}
                  </p>
                </button>
              ))}
            </div>
          )}
        </main>

        <footer className="bg-blue-600 p-4 text-white text-center text-sm">
          <p>
            &copy; {new Date().getFullYear()} Unity University Room Locator. All
            rights reserved.
          </p>
        </footer>
      </div>

      {showCancelDialog && selectedReservation && (
        <CancelReservation
          selectedReservation={selectedReservation}
          isCancelling={isCancelling}
          error={cancelError}
          handleCloseCancelDialog={handleCloseCancelDialog}
          onConfirmCancel={handleConfirmCancel}
        />
      )}

      {showLoginModal && (
        <LoginModal
          onClose={() => {
            setShowLoginModal(false);
            setSelectedReservation(null);
          }}
          onSuccess={(user) => {
            setCurrentUser(user);
            if (selectedReservation) {
              setShowCancelDialog(true);
            }
          }}
        />
      )}
    </div>
  );
};

export default ReservedRoomsPage;
