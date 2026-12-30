import { redirect } from "next/navigation";
import { TZDate } from "@date-fns/tz";
import { getHours } from "date-fns";
import { createSupabaseServerClient, getAuthUser } from "@/lib/supabase/server";
import {
  todayInTimezone,
  weekDatesContaining,
  shortDayLabel,
} from "@/lib/domain/dates";
import { isHabitScheduledOnDate, getScheduleVersionForDate } from "@/lib/domain/schedule";
import { WeeklyCalendar } from "@/components/shared/weekly-calendar";
import { TodayHabitList } from "@/components/habits/habit-card";
import type { HabitWithLog, CalendarDay } from "@/types";
import type { Habit, HabitScheduleVersion, HabitLog } from "@/types/database";

export const metadata = { title: "Today" };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getGreeting(timezone: string): string {
  const tzDate = new TZDate(new Date(), timezone);
  const hour = getHours(tzDate);
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type HabitWithVersions = Habit & {
  habit_schedule_versions: HabitScheduleVersion[];
};

export default async function TodayPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date: dateParam } = await searchParams;

  // 1. Auth check
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();

  // 2. Fetch profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("timezone, display_name")
    .eq("id", user.id)
    .single();

  const timezone = profile?.timezone ?? "UTC";
  const displayName = profile?.display_name ?? "there";

  // 3. Compute today + selected date
  const today = todayInTimezone(timezone);
  const selectedDate =
    dateParam && dateParam <= today ? dateParam : today;

  // 4. Fetch habits with schedule versions
  const { data: habitsRaw } = await supabase
    .from("habits")
    .select("*, habit_schedule_versions(*)")
    .eq("user_id", user.id)
    .is("archived_at", null)
    .order("sort_order");

  const habits = (habitsRaw ?? []) as unknown as HabitWithVersions[];

  // 5. Fetch logs for selected date
  const { data: logsRaw } = await supabase
    .from("habit_logs")
    .select("*")
    .eq("user_id", user.id)
    .eq("logged_date", selectedDate);

  const logs: HabitLog[] = logsRaw ?? [];

  // Build a log lookup map by habit_id
  const logMap = new Map<string, HabitLog>();
  for (const log of logs) {
    logMap.set(log.habit_id, log);
  }

  // 6 & 7. Filter to scheduled habits and merge logs → HabitWithLog[]
  const scheduledHabits: HabitWithLog[] = [];

  for (const habit of habits) {
    const { habit_schedule_versions: versions, ...habitFields } = habit;

    if (!isHabitScheduledOnDate(habitFields, versions, selectedDate)) continue;

    const activeVersion = getScheduleVersionForDate(versions, selectedDate) as HabitScheduleVersion | null;
    if (!activeVersion) continue;

    const log = logMap.get(habit.id) ?? null;

    scheduledHabits.push({
      ...habitFields,
      schedule: {
        id: activeVersion.id,
        frequency_type: activeVersion.frequency_type,
        specific_days: activeVersion.specific_days,
        times_per_week: activeVersion.times_per_week,
        effective_from: activeVersion.effective_from,
      },
      log: log
        ? {
            id: log.id,
            logged_date: log.logged_date,
            value: log.value,
            completed: log.completed,
            notes: log.notes,
            target_snapshot: log.target_snapshot,
            unit_snapshot: log.unit_snapshot,
          }
        : null,
      is_scheduled: true,
    });
  }

  // 8. Fetch week logs (for calendar activity dots)
  const weekDates = weekDatesContaining(selectedDate);
  const { data: weekLogsRaw } = await supabase
    .from("habit_logs")
    .select("logged_date")
    .eq("user_id", user.id)
    .gte("logged_date", weekDates[0])
    .lte("logged_date", weekDates[weekDates.length - 1]);

  const activityDates = new Set((weekLogsRaw ?? []).map((l) => l.logged_date));

  // 9. Build CalendarDay objects
  const calendarDays: CalendarDay[] = weekDates.map((date) => ({
    date,
    dayOfMonth: parseInt(date.split("-")[2], 10),
    dayLabel: shortDayLabel(date),
    isToday: date === today,
    isSelected: date === selectedDate,
    hasActivity: activityDates.has(date),
  }));

  const greeting = getGreeting(timezone);

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      {/* 1. Greeting */}
      <div>
        <p className="text-sm text-muted-foreground">{greeting},</p>
        <h1 className="text-2xl font-semibold">{displayName}</h1>
      </div>

      {/* 2. Weekly calendar strip */}
      <WeeklyCalendar days={calendarDays} today={today} />

      {/* 3–6. Progress card + habit list (client, optimistic) */}
      <TodayHabitList
        initialHabits={scheduledHabits}
        today={selectedDate}
        hasAnyHabits={habits.length > 0}
      />
    </div>
  );
}
