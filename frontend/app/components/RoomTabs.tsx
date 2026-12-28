"use client";

import React from "react";
import { Tabs } from "radix-ui";
import RoomCard from "./RoomCard";
import type { Room } from "../libs/interface";

interface RoomTabsProps {
  rooms: Room[];
  reservedRoomIds: string[];
  reservingRoomId: string | null;
  onReserve: (room: Room) => void;
}

const RoomTabs: React.FC<RoomTabsProps> = ({
  rooms,
  reservedRoomIds,
  reservingRoomId,
  onReserve,
}) => {
  const navClass =
    "text-black hover:bg-indigo-600 hover:text-white cursor-pointer transition-colors duration-200 data-[state=active]:text-white data-[state=active]:bg-indigo-600 p-2 w-full rounded-lg font-medium";

  const lectureRooms = rooms.filter((r) => r.type === "lecture");
  const labRooms = rooms.filter((r) => r.type === "lab");

  const renderGrid = (list: Room[]) => {
    if (list.length === 0) {
      return (
        <div className="py-8 text-center text-gray-500">
          No available rooms match the selected filters.
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-4 py-4">
        {list.map((room) => (
          <RoomCard
            key={room.id}
            name={room.roomId}
            building={room.building}
            department={room.department}
            capacity={room.capacity}
            features={room.amenities}
            isReserved={reservedRoomIds.includes(room.id)}
            isReserving={reservingRoomId === room.id}
            onReserve={() => onReserve(room)}
          />
        ))}
      </div>
    );
  };

  return (
    <Tabs.Root
      defaultValue="all_class"
      className="mt-6 border-t border-gray-300 z-10"
    >
      <Tabs.List className="flex justify-between space-x-4 bg-amber-50/90 backdrop-blur-md top-0 sticky z-20 p-2">
        <Tabs.Trigger value="all_class" className={navClass}>
          All Classes ({rooms.length})
        </Tabs.Trigger>
        <Tabs.Trigger value="lecture_class" className={navClass}>
          Lecture Classes ({lectureRooms.length})
        </Tabs.Trigger>
        <Tabs.Trigger value="lab_class" className={navClass}>
          Lab Classes ({labRooms.length})
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="all_class" className="relative">
        {renderGrid(rooms)}
      </Tabs.Content>
      <Tabs.Content value="lecture_class" className="relative">
        {renderGrid(lectureRooms)}
      </Tabs.Content>
      <Tabs.Content value="lab_class" className="relative">
        {renderGrid(labRooms)}
      </Tabs.Content>
    </Tabs.Root>
  );
};

export default RoomTabs;
