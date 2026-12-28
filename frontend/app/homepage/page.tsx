"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { IconType } from "react-icons";
import {
  FaUserTie as Nursing,
  FaChartLine as Economics,
  FaBriefcase as Accounting,
  FaBuilding as AllBuildings,
  FaUniversity as LectureHalls,
} from "react-icons/fa";
import BuildingCard from "../components/BuildingCards";
import LiveClock from "../components/LiveClock";
import LoginModal from "../components/LoginModal";
import ReserveModal, { type ReserveFormValues } from "../components/ReserveModal";
import RoomFilter from "../components/RoomFilter";
import RoomTabs from "../components/RoomTabs";
import {
  createBooking,
  getCourses,
  getCurrentUser,
  getRooms,
  logout,
} from "../api/auth";
import {
  fallbackCourses,
  fallbackRooms,
  type Course,
  type Room,
  type RoomFilterState,
  type User,
} from "../libs/interface";
import {
  addLocalReservation,
  getLocalReservations,
  getLocalUser,
  reservationConflicts,
  saveLocalUser,
} from "../libs/storage";
import {
  formatDateForDateInput,
  getCurrentAndNextHourTime,
} from "../utils/Time";

interface BuildingOption {
  name: string;
  department: string;
  icon: IconType;
}

const buildingMeta: BuildingOption[] = [
  { name: "B", department: "Nursing Department", icon: Nursing },
  { name: "C", department: "Economics Department", icon: Economics },
  { name: "D", department: "Accounting Department", icon: Accounting },
  { name: "J", department: "Lecture Halls", icon: LectureHalls },
];

export default function Home() {
  const initialDate = new Date();
  const initialSlots = getCurrentAndNextHourTime(1, initialDate);

  const [selectedBuilding, setSelectedBuilding] = useState("Any");
  const [filters, setFilters] = useState<RoomFilterState>({
    selectedDate: initialDate,
    periods: 1,
    timeSlot: initialSlots[0] || "",
    feature: "Any Features",
    maxCapacity: "",
  });

  const [allRooms, setAllRooms] = useState<Room[]>(fallbackRooms);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [courses, setCourses] = useState<Course[]>(fallbackCourses);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [showTabs, setShowTabs] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);
  const [reservedRoomIds, setReservedRoomIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [showLoginModal, setShowLoginModal] = useState(false);
  const [pendingReserveRoom, setPendingReserveRoom] = useState<Room | null>(
    null
  );
  const [activeReserveRoom, setActiveReserveRoom] = useState<Room | null>(null);
  const [isReserving, setIsReserving] = useState(false);
  const [reserveError, setReserveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const init = async () => {
      const [userRes, roomsRes, coursesRes] = await Promise.allSettled([
        getCurrentUser(),
        getRooms(),
        getCourses(),
      ]);
      if (!active) return;

      const resolvedUser =
        userRes.status === "fulfilled" && userRes.value
          ? userRes.value
          : getLocalUser();
      setCurrentUser(resolvedUser);

      if (roomsRes.status === "fulfilled") {
        setAllRooms(roomsRes.value);
      } else {
        setAllRooms(fallbackRooms);
      }

      if (coursesRes.status === "fulfilled" && coursesRes.value.length > 0) {
        setCourses(coursesRes.value);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const buildingCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const room of allRooms) {
      const key = room.building.toUpperCase();
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [allRooms]);

  const getDateAndDay = () => {
    const dateStr = formatDateForDateInput(filters.selectedDate);
    const dayName = filters.selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
    });
    const timeSlot = filters.timeSlot || "8:30 AM-9:30 AM";
    return { dateStr, dayName, timeSlot };
  };

  const handleFindRooms = async () => {
    setIsLoading(true);
    setFeedback(null);
    setReservedRoomIds([]);
    setShowTabs(true);

    const { dateStr, dayName, timeSlot } = getDateAndDay();

    try {
      const fetchedRooms = await getRooms({
        status: "available",
        date: dateStr,
        day: dayName,
        timeSlot,
      });
      setRooms(fetchedRooms);
      setUsingFallback(false);
    } catch {
      const localReservations = getLocalReservations();
      const availableOffline = fallbackRooms.filter(
        (room) =>
          room.status === "available" &&
          !localReservations.some((res) =>
            reservationConflicts(res, room.id, dateStr, dayName, timeSlot)
          )
      );
      setRooms(availableOffline);
      setUsingFallback(true);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (room.status !== "available") return false;
      if (
        selectedBuilding !== "Any" &&
        room.building.toLowerCase() !== selectedBuilding.toLowerCase()
      ) {
        return false;
      }
      if (
        filters.feature !== "Any Features" &&
        !room.amenities.some(
          (a) => a.toLowerCase() === filters.feature.toLowerCase()
        )
      ) {
        return false;
      }
      if (filters.maxCapacity) {
        const cap = Number(filters.maxCapacity);
        if (!Number.isNaN(cap) && room.capacity > cap) {
          return false;
        }
      }
      return true;
    });
  }, [rooms, selectedBuilding, filters.feature, filters.maxCapacity]);

  const handleOpenReserve = (room: Room) => {
    setReserveError(null);
    if (!currentUser) {
      setPendingReserveRoom(room);
      setShowLoginModal(true);
      return;
    }
    setActiveReserveRoom(room);
  };

  const handleConfirmReserve = async (values: ReserveFormValues) => {
    if (!activeReserveRoom) return;
    const { dateStr, dayName, timeSlot } = getDateAndDay();

    setIsReserving(true);
    setReserveError(null);

    try {
      if (usingFallback) {
        const localReservations = getLocalReservations();
        const conflict = localReservations.some((res) =>
          reservationConflicts(
            res,
            activeReserveRoom.id,
            dateStr,
            dayName,
            timeSlot
          )
        );
        if (conflict) {
          setReserveError("Room is already booked for this time slot.");
          return;
        }
        addLocalReservation({
          id: `local_${Date.now()}`,
          roomId: activeReserveRoom.id,
          course: values.course,
          department: values.department,
          section: values.section,
          time: timeSlot,
          room: `Block ${activeReserveRoom.building}, Room ${activeReserveRoom.roomId}`,
          date: dateStr,
          day: dayName,
          teacher: values.teacher,
          instructorId: currentUser?.id,
        });
      } else {
        await createBooking({
          roomId: activeReserveRoom.id,
          roomName: `Block ${activeReserveRoom.building}, Room ${activeReserveRoom.roomId}`,
          courseId: values.courseId,
          course: values.course,
          department: values.department,
          section: values.section,
          teacher: values.teacher,
          day: dayName,
          date: dateStr,
          timeSlot,
        });
      }

      setReservedRoomIds((prev) =>
        prev.includes(activeReserveRoom.id)
          ? prev
          : [...prev, activeReserveRoom.id]
      );
      setFeedback(
        `Reserved Room ${activeReserveRoom.roomId} (Block ${activeReserveRoom.building}) for ${values.course} on ${dateStr} (${timeSlot}).`
      );
      setActiveReserveRoom(null);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setReserveError("Please sign in again to complete your reservation.");
        setShowLoginModal(true);
      } else if (axios.isAxiosError(err) && err.response?.data?.error) {
        setReserveError(String(err.response.data.error));
      } else {
        setReserveError(
          `Could not reserve Room ${activeReserveRoom.roomId}. Please try again.`
        );
      }
    } finally {
      setIsReserving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Ignore if backend is offline
    }
    saveLocalUser(null);
    setCurrentUser(null);
  };

  const { dateStr, timeSlot } = getDateAndDay();

  return (
    <div className="p-2 sm:p-4 bg-amber-50 text-black min-h-screen">
      <div className="w-full bg-indigo-600 text-amber-50 flex flex-wrap items-center justify-between gap-4 p-4 rounded-tl-2xl rounded-tr-2xl mb-6">
        <div>
          <h1 className="text-sm uppercase tracking-wide text-indigo-100">
            Unity University
          </h1>
          <p className="text-3xl font-bold">Free Room Locator</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/reserves"
            className="px-5 py-2.5 bg-white text-indigo-600 font-semibold text-base rounded-xl shadow-lg hover:bg-indigo-500 hover:text-white transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-indigo-300"
            aria-label="View reserved rooms"
          >
            Reserved Rooms
          </Link>

          {currentUser ? (
            <>
              <Link
                href="/profile"
                className="px-4 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white font-semibold rounded-xl transition"
              >
                {currentUser.name}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl transition cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowLoginModal(true)}
              className="px-5 py-2.5 bg-indigo-800 hover:bg-indigo-900 text-white font-semibold rounded-xl transition cursor-pointer"
            >
              Sign In
            </button>
          )}
        </div>

        <LiveClock />
      </div>

      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-3">Select Building</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => setSelectedBuilding("Any")}
            className={`p-4 border rounded-xl cursor-pointer hover:shadow-lg transition text-left w-full ${
              selectedBuilding === "Any"
                ? "border-blue-600 bg-blue-50"
                : "border-gray-200 bg-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-full">
                <AllBuildings size={28} className="text-indigo-700" />
              </div>
              <div>
                <p className="font-bold">ANY</p>
                <p className="text-sm text-gray-500">All buildings</p>
                <p className="text-xs text-blue-600">{allRooms.length} rooms</p>
              </div>
            </div>
          </button>
          {buildingMeta.map((b) => (
            <BuildingCard
              key={b.name}
              name={b.name}
              department={b.department}
              rooms={buildingCounts[b.name] || 0}
              selected={selectedBuilding === b.name}
              icon={b.icon}
              onClick={() => setSelectedBuilding(b.name)}
            />
          ))}
        </div>
      </div>

      <RoomFilter filters={filters} onChange={setFilters} />

      <button
        type="button"
        disabled={isLoading}
        className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold px-4 py-3 rounded-lg w-full cursor-pointer transition-colors"
        onClick={handleFindRooms}
      >
        {isLoading ? "Searching Available Rooms..." : "Find Available Rooms"}
      </button>

      {usingFallback && showTabs && (
        <p className="mt-3 text-sm text-amber-800 bg-amber-100 border border-amber-300 rounded-lg px-4 py-2">
          Backend server is unreachable — showing local sample rooms (offline
          reservations are saved in your browser).
        </p>
      )}

      {feedback && (
        <p className="mt-3 text-sm text-indigo-900 bg-indigo-100 border border-indigo-300 rounded-lg px-4 py-2">
          {feedback}
        </p>
      )}

      {showTabs && !isLoading && (
        <RoomTabs
          rooms={filteredRooms}
          reservedRoomIds={reservedRoomIds}
          reservingRoomId={isReserving ? activeReserveRoom?.id || null : null}
          onReserve={handleOpenReserve}
        />
      )}

      {showLoginModal && (
        <LoginModal
          onClose={() => {
            setShowLoginModal(false);
            setPendingReserveRoom(null);
          }}
          onSuccess={(user) => {
            setCurrentUser(user);
            if (pendingReserveRoom) {
              setActiveReserveRoom(pendingReserveRoom);
              setPendingReserveRoom(null);
            }
          }}
        />
      )}

      {activeReserveRoom && (
        <ReserveModal
          room={activeReserveRoom}
          dateStr={dateStr}
          timeSlot={timeSlot}
          courses={courses}
          currentUser={currentUser}
          isSubmitting={isReserving}
          error={reserveError}
          onClose={() => {
            setActiveReserveRoom(null);
            setReserveError(null);
          }}
          onSubmit={handleConfirmReserve}
        />
      )}
    </div>
  );
}
