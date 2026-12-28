import { FC } from "react";
import { IconType } from "react-icons";

interface BuildingCardProps {
  name: string;
  department: string;
  rooms: number;
  selected?: boolean;
  onClick: () => void;
  icon: IconType;
}

const BuildingCard: FC<BuildingCardProps> = ({
  name,
  department,
  rooms,
  selected,
  onClick,
  icon: IconComponent,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`p-4 border rounded-xl cursor-pointer hover:shadow-lg transition text-left w-full ${
      selected ? "border-blue-600 bg-blue-50" : "border-gray-200 bg-white"
    }`}
  >
    <div className="flex items-center gap-3">
      <div className="bg-blue-100 p-2 rounded-full">
        <IconComponent size={28} className="text-indigo-700" />
      </div>
      <div>
        <p className="font-bold">Block {name}</p>
        <p className="text-sm text-gray-500">{department}</p>
        <p className="text-xs text-blue-600">{rooms} rooms</p>
      </div>
    </div>
  </button>
);

export default BuildingCard;
