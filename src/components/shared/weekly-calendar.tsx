"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import type { CalendarDay } from "@/types";

interface WeeklyCalendarProps {
  days: CalendarDay[];
  today: string;
}

export function WeeklyCalendar({ days, today }: WeeklyCalendarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleDayClick(date: string) {
    if (date > today) return; // Future dates: not allowed
    const params = new URLSearchParams(searchParams.toString());
    if (date === today) {
      params.delete("date"); // Clean URL for today
    } else {
      params.set("date", date);
    }
    const query = params.toString();
    router.push(query ? `?${query}` : "?");
  }

  return (
    <div className="flex justify-between gap-1 px-1" role="toolbar" aria-label="Weekly calendar">
      {days.map((day) => {
        const isFuture = day.date > today;

        return (
          <button
            key={day.date}
            onClick={() => handleDayClick(day.date)}
            disabled={isFuture}
            aria-label={`${day.dayLabel} ${day.dayOfMonth}${day.isSelected ? ", selected" : ""}${day.isToday ? ", today" : ""}`}
            aria-pressed={day.isSelected}
            className={cn(
              "flex flex-col items-center gap-0.5 w-10 py-2 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              day.isSelected
                ? "bg-primary text-primary-foreground"
                : day.isToday
                  ? "text-primary"
                  : "text-foreground",
              isFuture && "opacity-40 cursor-not-allowed",
              !day.isSelected && !isFuture && "hover:bg-muted cursor-pointer",
            )}
          >
            <span className="text-xs font-medium leading-none">{day.dayLabel}</span>
            <span className="text-sm font-semibold leading-none mt-1">{day.dayOfMonth}</span>
            {/* Activity dot row — always present to keep layout stable */}
            <div className="h-1.5 mt-0.5 flex items-center justify-center">
              {day.hasActivity && !day.isSelected && (
                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}
