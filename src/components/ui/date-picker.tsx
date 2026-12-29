
"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  ChevronsUpDown,
} from "lucide-react";

interface DatePickerProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
  minDate?: Date | null;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function normalizeDate(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(
  first: Date | null,
  second: Date | null
): boolean {
  if (!first || !second) return false;

  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function isBeforeDate(first: Date, second: Date): boolean {
  return normalizeDate(first).getTime() < normalizeDate(second).getTime();
}

export default function DatePicker({
  value = null,
  onChange,
  placeholder = "Select date",
  minDate = null,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState<Date | null>(value);
  const [tempDate, setTempDate] = useState<Date | null>(value);

  // Do not calculate the current date during prerendering.
  const [today, setToday] = useState<Date | null>(null);

  // Safe initial values. These are updated after mounting.
  const [viewMonth, setViewMonth] = useState(
    value?.getMonth() ?? 0
  );
  const [viewYear, setViewYear] = useState(
    value?.getFullYear() ?? 2000
  );

  const pickerRef = useRef<HTMLDivElement>(null);

  // Calculate today's date only in the browser.
  useEffect(() => {
    const currentDate = new Date();

    setToday(currentDate);

    if (!value) {
      setViewMonth(currentDate.getMonth());
      setViewYear(currentDate.getFullYear());
    }
  }, []);

  // Synchronize the component when the parent changes its value.
  useEffect(() => {
    setSelectedDate(value);
    setTempDate(value);

    if (value) {
      setViewMonth(value.getMonth());
      setViewYear(value.getFullYear());
    }
  }, [value]);

  // Close the calendar when clicking outside.
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, []);

  // Generate the calendar dates, including adjacent-month dates.
  function getCalendarDays(): Date[] {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const lastDay = new Date(viewYear, viewMonth + 1, 0);

    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const previousMonthLastDay = new Date(
      viewYear,
      viewMonth,
      0
    ).getDate();

    const days: Date[] = [];

    // Previous month's dates.
    for (let i = startingDay - 1; i >= 0; i--) {
      days.push(
        new Date(
          viewYear,
          viewMonth - 1,
          previousMonthLastDay - i
        )
      );
    }

    // Current month's dates.
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(viewYear, viewMonth, day));
    }

    // Next month's dates.
    const remainingDays = (7 - (days.length % 7)) % 7;

    for (let day = 1; day <= remainingDays; day++) {
      days.push(new Date(viewYear, viewMonth + 1, day));
    }

    return days;
  }

  function isDisabledDate(date: Date): boolean {
    if (!minDate) return false;

    return isBeforeDate(date, minDate);
  }

  function handleDateSelect(date: Date) {
    if (isDisabledDate(date)) return;

    setTempDate(normalizeDate(date));
  }

  function handlePreviousMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((year) => year - 1);
    } else {
      setViewMonth((month) => month - 1);
    }
  }

  function handleNextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((year) => year + 1);
    } else {
      setViewMonth((month) => month + 1);
    }
  }

  function handleDone() {
    if (tempDate && isDisabledDate(tempDate)) return;

    setSelectedDate(tempDate);
    onChange?.(tempDate);
    setIsOpen(false);
  }

  function handleCancel() {
    setTempDate(selectedDate);
    setIsOpen(false);
  }

  function handleOpen() {
    setTempDate(selectedDate);

    if (selectedDate) {
      setViewMonth(selectedDate.getMonth());
      setViewYear(selectedDate.getFullYear());
    } else if (today) {
      setViewMonth(today.getMonth());
      setViewYear(today.getFullYear());
    }

    setIsOpen(true);
  }

  const currentYear = today?.getFullYear() ?? viewYear;

  const years = Array.from(
    { length: 101 },
    (_, index) => currentYear - 50 + index
  );

  // Include selected or minimum-date years if outside the normal range.
  if (value && !years.includes(value.getFullYear())) {
    years.push(value.getFullYear());
  }

  if (minDate && !years.includes(minDate.getFullYear())) {
    years.push(minDate.getFullYear());
  }

  years.sort((a, b) => a - b);

  const days = getCalendarDays();

  const formattedDate = selectedDate
    ? selectedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <div ref={pickerRef} className="relative w-full">
      {/* Date picker trigger */}
      <button
        type="button"
        onClick={handleOpen}
        className="flex h-11 w-full items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 shadow-sm transition hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
      >
        <span
          className={
            selectedDate ? "text-zinc-900" : "text-zinc-400"
          }
        >
          {formattedDate || placeholder}
        </span>

        <CalendarIcon className="h-4 w-4 text-zinc-400" />
      </button>

      {/* Calendar popup */}
      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-[320px] rounded-xl border border-zinc-200 bg-white p-4 shadow-xl">
          {/* Month and year navigation */}
          <div className="mb-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePreviousMonth}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
              aria-label="Previous month"
            >
              <ChevronDown className="h-4 w-4 rotate-90" />
            </button>

            <div className="flex flex-1 items-center justify-center gap-2">
              {/* Month selector */}
              <div className="relative">
                <select
                  value={viewMonth}
                  onChange={(event) =>
                    setViewMonth(Number(event.target.value))
                  }
                  className="h-9 appearance-none rounded-lg border border-zinc-200 bg-white pl-3 pr-8 text-sm font-medium text-zinc-800 outline-none hover:bg-zinc-50 focus:ring-2 focus:ring-orange-500/20"
                >
                  {MONTHS.map((month, index) => (
                    <option key={month} value={index}>
                      {month}
                    </option>
                  ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              </div>

              {/* Year selector */}
              <div className="relative">
                <select
                  value={viewYear}
                  onChange={(event) =>
                    setViewYear(Number(event.target.value))
                  }
                  className="h-9 appearance-none rounded-lg border border-zinc-200 bg-white pl-3 pr-8 text-sm font-medium text-zinc-800 outline-none hover:bg-zinc-50 focus:ring-2 focus:ring-orange-500/20"
                >
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>

                <ChevronsUpDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
              aria-label="Next month"
            >
              <ChevronDown className="h-4 w-4 -rotate-90" />
            </button>
          </div>

          {/* Weekday labels */}
          <div className="mb-2 grid grid-cols-7">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="flex h-9 items-center justify-center text-xs font-medium text-zinc-400"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar dates */}
          <div className="grid grid-cols-7 gap-y-1">
            {days.map((date, index) => {
              const isCurrentMonth =
                date.getMonth() === viewMonth;

              const isSelected = isSameDay(date, tempDate);

              const isToday = isSameDay(date, today);

              const isDisabled = isDisabledDate(date);

              return (
                <button
                  key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${index}`}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleDateSelect(date)}
                  className={`
                    flex h-9 w-full items-center justify-center rounded-lg text-sm transition
                    ${
                      isSelected
                        ? "bg-orange-500 font-semibold text-white hover:bg-orange-600"
                        : isToday
                          ? "border border-orange-400 font-semibold text-orange-600"
                          : isCurrentMonth
                            ? "text-zinc-700 hover:bg-zinc-100"
                            : "text-zinc-300 hover:bg-zinc-50"
                    }
                    ${
                      isDisabled
                        ? "cursor-not-allowed opacity-30 hover:bg-transparent"
                        : ""
                    }
                  `}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-800"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleDone}
              disabled={
                !tempDate || isDisabledDate(tempDate)
              }
              className="rounded-lg bg-[#ef7f2a]-500 px-5 py-2 text-sm font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
