"use client";

import React, { useState, useEffect } from "react";

const LiveClock = () => {
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  useEffect(() => {
    setCurrentTime(new Date());
    const timerId = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-2 bg-white rounded-lg shadow-md min-w-[220px]">
      <p className="text-sm font-semibold text-blue-800 mb-1">
        Current Date:{" "}
        <span className="font-bold">
          {currentTime
            ? currentTime.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : "Loading..."}
        </span>
      </p>
      <p className="text-sm font-semibold text-blue-800">
        Current Time:{" "}
        <span className="font-bold">
          {currentTime
            ? currentTime.toLocaleTimeString("en-US", {
                hour: "numeric",
                minute: "2-digit",
                second: "2-digit",
                hour12: true,
              })
            : "--:--:--"}
        </span>
      </p>
    </div>
  );
};

export default LiveClock;
