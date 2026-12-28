"use client";

import React, { useMemo } from "react";
import {
  formatDateForDateInput,
  getCurrentAndNextHourTime,
  parseDateInputValue,
} from "../utils/Time";

interface ChooseTimeProps {
  selectedDate: Date;
  periods: number;
  timeSlot: string;
  onDateChange: (date: Date, nextTimeSlot: string) => void;
  onPeriodsChange: (periods: number, nextTimeSlot: string) => void;
  onTimeSlotChange: (timeSlot: string) => void;
}

const ChooseTime: React.FC<ChooseTimeProps> = ({
  selectedDate,
  periods,
  timeSlot,
  onDateChange,
  onPeriodsChange,
  onTimeSlotChange,
}) => {
  const timeOptions = useMemo(
    () => getCurrentAndNextHourTime(periods, selectedDate),
    [periods, selectedDate]
  );

  const handleDateInput = (value: string) => {
    const parsed = parseDateInputValue(value);
    if (!parsed) return;
    const nextOptions = getCurrentAndNextHourTime(periods, parsed);
    onDateChange(parsed, nextOptions[0] || "");
  };

  const handlePeriodsInput = (nextPeriods: number) => {
    const nextOptions = getCurrentAndNextHourTime(nextPeriods, selectedDate);
    onPeriodsChange(nextPeriods, nextOptions[0] || "");
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Choose Time</h2>
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex flex-col gap-1">
          <label htmlFor="start-date" className="text-sm font-medium">
            Select Date
          </label>
          <input
            type="date"
            id="start-date"
            onChange={(e) => handleDateInput(e.target.value)}
            value={formatDateForDateInput(selectedDate)}
            min={formatDateForDateInput(new Date())}
            className="block w-full bg-white border border-gray-300 hover:border-gray-400 px-4 py-3 rounded-lg shadow-sm leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer transition duration-300 ease-in-out text-gray-700"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="periods-select" className="text-sm font-medium">
            Select Number of Periods
          </label>
          <select
            id="periods-select"
            value={periods}
            className="block w-full bg-white border border-gray-300 hover:border-gray-400 px-4 py-3 pr-8 rounded-lg shadow-sm leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer transition duration-300 ease-in-out"
            onChange={(e) => handlePeriodsInput(Number(e.target.value))}
          >
            <option value={1}>1 Period (1 hr)</option>
            <option value={2}>2 Periods (2 hrs)</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="time-slot-select" className="text-sm font-medium">
            Select Time
          </label>
          <select
            id="time-slot-select"
            value={timeSlot}
            onChange={(e) => onTimeSlotChange(e.target.value)}
            disabled={timeOptions.length === 0}
            className="block w-full bg-white border border-gray-300 hover:border-gray-400 px-4 py-3 pr-8 rounded-lg shadow-sm leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer transition duration-300 ease-in-out disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            {timeOptions.length > 0 ? (
              timeOptions.map((timeRange) => (
                <option key={timeRange} value={timeRange}>
                  {timeRange}
                </option>
              ))
            ) : (
              <option value="">No available times</option>
            )}
          </select>
        </div>
      </div>
    </div>
  );
};

export default ChooseTime;
