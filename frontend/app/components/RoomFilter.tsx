import { FC } from "react";
import ChooseTime from "./ChooseTime";
import type { RoomFilterState } from "../libs/interface";

interface RoomFilterProps {
  filters: RoomFilterState;
  onChange: (next: RoomFilterState) => void;
}

const RoomFilter: FC<RoomFilterProps> = ({ filters, onChange }) => (
  <div>
    <ChooseTime
      selectedDate={filters.selectedDate}
      periods={filters.periods}
      timeSlot={filters.timeSlot}
      onDateChange={(selectedDate, timeSlot) =>
        onChange({ ...filters, selectedDate, timeSlot })
      }
      onPeriodsChange={(periods, timeSlot) =>
        onChange({ ...filters, periods, timeSlot })
      }
      onTimeSlotChange={(timeSlot) => onChange({ ...filters, timeSlot })}
    />
    <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
      <select
        aria-label="Filter by feature"
        value={filters.feature}
        onChange={(e) => onChange({ ...filters, feature: e.target.value })}
        className="border border-gray-300 bg-white px-4 py-2 rounded-lg shadow-sm"
      >
        <option value="Any Features">Any Features</option>
        <option value="Projector">Projector</option>
        <option value="Whiteboard">Whiteboard</option>
        <option value="Smart Board">Smart Board</option>
        <option value="AC">AC</option>
      </select>
      <select
        aria-label="Filter by capacity"
        value={filters.maxCapacity}
        onChange={(e) => onChange({ ...filters, maxCapacity: e.target.value })}
        className="border border-gray-300 bg-white px-4 py-2 rounded-lg shadow-sm"
      >
        <option value="">Any Capacity</option>
        <option value="30">Up to 30</option>
        <option value="50">Up to 50</option>
        <option value="100">Up to 100</option>
      </select>
    </div>
  </div>
);

export default RoomFilter;
