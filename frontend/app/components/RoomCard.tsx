import { FC } from "react";

interface RoomCardProps {
  name: string;
  building: string;
  department: string;
  capacity: number;
  features: string[];
  isReserved?: boolean;
  isReserving?: boolean;
  onReserve: () => void;
}

const RoomCard: FC<RoomCardProps> = ({
  name,
  building,
  department,
  capacity,
  features,
  isReserved = false,
  isReserving = false,
  onReserve,
}) => (
  <div className="border border-gray-200 bg-white p-4 rounded-xl shadow-sm w-full md:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1rem)] flex flex-col justify-between">
    <div>
      <div className="flex justify-between items-start mb-1">
        <div>
          <p className="font-semibold text-lg">Room {name}</p>
          <p className="text-xs text-gray-500">
            Block {building} &middot; {department}
          </p>
        </div>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            isReserved
              ? "bg-amber-100 text-amber-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {isReserved ? "Reserved" : "Available"}
        </span>
      </div>
      <p className="text-sm text-gray-600 mb-2">Capacity: {capacity} people</p>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {features.map((f) => (
          <span
            key={f}
            className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
          >
            {f}
          </span>
        ))}
      </div>
    </div>
    <button
      type="button"
      onClick={onReserve}
      disabled={isReserved || isReserving}
      className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white w-full py-2 rounded-lg font-medium transition-colors cursor-pointer disabled:cursor-not-allowed"
    >
      {isReserved ? "Reserved" : isReserving ? "Reserving..." : "Reserve"}
    </button>
  </div>
);

export default RoomCard;
