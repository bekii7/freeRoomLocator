import moment from "moment";

export function getCurrentAndNextHourTime(
  periods: number,
  selectedDate: Date | null | undefined
): string[] {
  const availableHours: string[] = [];
  const actualNow = new Date();

  if (!selectedDate || Number.isNaN(selectedDate.getTime())) {
    return [];
  }

  const todayStart = new Date(actualNow);
  todayStart.setHours(0, 0, 0, 0);

  const selectedDayStart = new Date(selectedDate);
  selectedDayStart.setHours(0, 0, 0, 0);

  // Do not generate slots for past dates
  if (selectedDayStart.getTime() < todayStart.getTime()) {
    return [];
  }

  // Daily bounds: 8:30 AM to 5:30 PM on the selected day
  const startBound = new Date(selectedDate);
  startBound.setHours(8, 30, 0, 0);

  const endBound = new Date(selectedDate);
  endBound.setHours(17, 30, 0, 0);

  // Lunch break: 12:30 PM to 1:30 PM
  const breakStartTime = new Date(selectedDate);
  breakStartTime.setHours(12, 30, 0, 0);

  const breakEndTime = new Date(selectedDate);
  breakEndTime.setHours(13, 30, 0, 0);

  const isToday = selectedDayStart.getTime() === todayStart.getTime();
  let currentIterationTime: Date;

  if (isToday) {
    if (actualNow.getTime() < startBound.getTime()) {
      currentIterationTime = new Date(startBound);
    } else if (actualNow.getTime() >= endBound.getTime()) {
      return [];
    } else {
      // Snap forward to the next :30 mark
      currentIterationTime = new Date(actualNow);
      const currentMinutes = currentIterationTime.getMinutes();
      if (currentMinutes < 30) {
        currentIterationTime.setMinutes(30, 0, 0);
      } else {
        currentIterationTime.setHours(
          currentIterationTime.getHours() + 1,
          30,
          0,
          0
        );
      }
    }
  } else {
    currentIterationTime = new Date(startBound);
  }

  if (currentIterationTime.getTime() >= endBound.getTime()) {
    return [];
  }

  const slotDurationInMinutes = periods === 1 ? 60 : periods === 2 ? 120 : 0;
  if (slotDurationInMinutes === 0) {
    return [];
  }

  const tempTime = new Date(currentIterationTime);
  while (tempTime.getTime() < endBound.getTime()) {
    const potentialSlotEndTime = new Date(tempTime);
    potentialSlotEndTime.setMinutes(
      tempTime.getMinutes() + slotDurationInMinutes
    );

    if (potentialSlotEndTime.getTime() > endBound.getTime()) {
      break;
    }

    const isBeforeBreak =
      potentialSlotEndTime.getTime() <= breakStartTime.getTime();
    const isAfterBreak = tempTime.getTime() >= breakEndTime.getTime();

    if (isBeforeBreak || isAfterBreak) {
      availableHours.push(
        `${moment(tempTime).format("h:mm A")}-${moment(
          potentialSlotEndTime
        ).format("h:mm A")}`
      );
      tempTime.setMinutes(tempTime.getMinutes() + slotDurationInMinutes);
    } else {
      tempTime.setTime(breakEndTime.getTime());
      if (tempTime.getTime() >= endBound.getTime()) {
        break;
      }
    }
  }

  return availableHours;
}

export function formatDateForDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function parseDateInputValue(value: string): Date | null {
  if (!value) return null;
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return null;
  }
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}
