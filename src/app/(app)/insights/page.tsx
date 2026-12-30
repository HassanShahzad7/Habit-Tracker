import { redirect } from "next/navigation";
import { getAuthUser, createSupabaseServerClient } from "@/lib/supabase/server";
import { todayInTimezone, isBefore_ } from "@/lib/domain/dates";
import { calculateDailyStreak, calculateWeeklyStreak } from "@/lib/domain/streaks";
import { calculateCompletionRate } from "@/lib/domain/completions";
import { StatsGrid } from "@/components/insights/stats-grid";
import { CalendarHeatmap } from "@/components/insights/calendar-heatmap";
import { StreakCard } from "@/components/insights/streak-card";
import { CompletionChart } from "@/components/insights/completion-chart";
import type { HabitWithSchedule, StreakInfo, CompletionRate } from "@/types";

export const metadata = { title: "Insights" };

function offsetDate(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default async function InsightsPage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();

  // ── Fetch profile ────────────────────────────────────────────────
  const { data: profile } = await supabase
    .from("profiles")
    .select("timezone, week_start_day")
    .eq("id", user.id)
    .single();

  const timezone = profile?.timezone ?? "UTC";
  const weekStartDay = profile?.week_start_day ?? 1;
  const today = todayInTimezone(timezone);
  const ninetyDaysAgo = offsetDate(today, -89); // 90 days inclusive
  const thirtyDaysAgo = offsetDate(today, -29); // 30 days inclusive

  // ── Fetch habits (non-archived) with their schedule versions ─────
  const { data: habitsRaw } = await supabase
    .from("habits")
    .select("*, habit_schedule_versions(*)")
    .eq("user_id", user.id)
    .is("archived_at", null)
    .order("sort_order", { ascending: true });

  // ── Fetch last 90 days of logs ───────────────────────────────────
  const { data: logsRaw } = await supabase
    .from("habit_logs")
    .select("habit_id, logged_date, completed, value")
    .eq("user_id", user.id)
    .gte("logged_date", ninetyDaysAgo)
    .lte("logged_date", today);

  const logs = logsRaw ?? [];

  type HabitRaw = NonNullable<typeof habitsRaw>[number];

  // Build habit + schedule version objects
  const habits: HabitWithSchedule[] = (habitsRaw ?? [])
    .map((h: HabitRaw) => {
      const versions = (
        (h as HabitRaw & { habit_schedule_versions: unknown[] }).habit_schedule_versions ?? []
      ) as Array<{
        id: string;
        frequency_type: "daily" | "specific_days" | "times_per_week";
        specific_days: number[];
        times_per_week: number | null;
        effective_from: string;
        effective_until: string | null;
      }>;

      const activeVersion = versions.find((v) => v.effective_until === null) ?? versions[0];
      if (!activeVersion) return null;

      return {
        id: h.id,
        user_id: h.user_id,
        goal_id: h.goal_id,
        name: h.name,
        description: h.description,
        category: h.category,
        icon: h.icon,
        color: h.color,
        tracking_type: h.tracking_type,
        target_value: h.target_value,
        unit: h.unit,
        start_date: h.start_date,
        end_date: h.end_date,
        archived_at: h.archived_at,
        sort_order: h.sort_order,
        reminder_time: h.reminder_time,
        created_at: h.created_at,
        updated_at: h.updated_at,
        schedule: {
          id: activeVersion.id,
          frequency_type: activeVersion.frequency_type,
          specific_days: activeVersion.specific_days,
          times_per_week: activeVersion.times_per_week,
          effective_from: activeVersion.effective_from,
        },
      } satisfies HabitWithSchedule;
    })
    .filter((h): h is HabitWithSchedule => h !== null);

  // ── Compute per-habit streaks + 30-day completion rates ──────────
  type HabitStats = {
    habit: HabitWithSchedule;
    streak: StreakInfo;
    completionRate: CompletionRate;
    versions: Array<{
      effective_from: string;
      effective_until: string | null;
      frequency_type: "daily" | "specific_days" | "times_per_week";
      specific_days: number[];
      times_per_week: number | null;
    }>;
  };

  const habitStats: HabitStats[] = habits.map((habit) => {
    const habitRaw = (habitsRaw ?? []).find((h) => h.id === habit.id);
    const versions = (
      (habitRaw as typeof habitRaw & { habit_schedule_versions?: unknown[] })?.habit_schedule_versions ?? []
    ) as Array<{
      id: string;
      frequency_type: "daily" | "specific_days" | "times_per_week";
      specific_days: number[];
      times_per_week: number | null;
      effective_from: string;
      effective_until: string | null;
    }>;

    const habitLogs = logs.filter((l) => l.habit_id === habit.id);

    const isWeekly = habit.schedule.frequency_type === "times_per_week";
    const streak = isWeekly
      ? calculateWeeklyStreak(habit, versions, habitLogs, today, weekStartDay, habit.target_value)
      : calculateDailyStreak(habit, versions, habitLogs, today, habit.target_value);

    const completionRate = calculateCompletionRate(
      habit,
      versions,
      habitLogs,
      thirtyDaysAgo,
      today,
      today,
      weekStartDay,
      habit.target_value,
    );

    return { habit, streak, completionRate, versions };
  });

  // ── Aggregate stats ──────────────────────────────────────────────
  const bestCurrentStreak = habitStats.reduce(
    (max, s) => Math.max(max, s.streak.current),
    0,
  );
  const bestLongestStreak = habitStats.reduce(
    (max, s) => Math.max(max, s.streak.longest),
    0,
  );
  const avgCompletionPct =
    habitStats.length > 0
      ? Math.round(
          (habitStats.reduce((sum, s) => sum + s.completionRate.rate, 0) /
            habitStats.length) *
            100,
        )
      : 0;

  // ── Build calendar heatmap data (last 90 days) ───────────────────
  const calendarMap = new Map<string, number>();
  for (const log of logs) {
    if (!isBefore_(log.logged_date, ninetyDaysAgo) && !isBefore_(today, log.logged_date)) {
      if (log.completed || (log.value !== null && log.value > 0)) {
        calendarMap.set(log.logged_date, (calendarMap.get(log.logged_date) ?? 0) + 1);
      }
    }
  }

  // Build 90-day date array
  const calendarData: { date: string; count: number }[] = [];
  let cur = ninetyDaysAgo;
  while (!isBefore_(today, cur)) {
    calendarData.push({ date: cur, count: calendarMap.get(cur) ?? 0 });
    const d = new Date(cur + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() + 1);
    cur = d.toISOString().slice(0, 10);
  }

  // ── Completion chart bars ────────────────────────────────────────
  const completionBars = habitStats
    .filter((s) => s.completionRate.scheduled > 0)
    .sort((a, b) => b.completionRate.rate - a.completionRate.rate)
    .map((s) => ({
      label: s.habit.name,
      rate: s.completionRate.rate,
      completed: s.completionRate.completed,
      scheduled: s.completionRate.scheduled,
    }));

  // ── Sort habit stats by current streak desc ──────────────────────
  const sortedHabitStats = [...habitStats].sort(
    (a, b) => b.streak.current - a.streak.current,
  );

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-bold text-foreground">Insights</h1>

      {habits.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 text-3xl" aria-hidden="true">
            📊
          </div>
          <h2 className="text-base font-semibold text-foreground mb-1">No habits yet</h2>
          <p className="text-sm text-muted-foreground max-w-xs">
            Start tracking habits to see your insights here.
          </p>
        </div>
      ) : (
        <>
          {/* Stats grid */}
          <StatsGrid
            currentStreak={bestCurrentStreak}
            longestStreak={bestLongestStreak}
            avgCompletionRate={avgCompletionPct}
            totalHabits={habits.length}
          />

          {/* Calendar heatmap */}
          <CalendarHeatmap data={calendarData} />

          {/* 30-day completion chart */}
          {completionBars.length > 0 && (
            <CompletionChart bars={completionBars} title="30-day completion by habit" />
          )}

          {/* Per-habit breakdown */}
          <section>
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Habit breakdown
            </h2>
            <div className="flex flex-col gap-3">
              {sortedHabitStats.map(({ habit, streak, completionRate }) => (
                <StreakCard
                  key={habit.id}
                  habitName={habit.name}
                  habitIcon={habit.icon}
                  habitColor={habit.color}
                  habitCategory={habit.category}
                  streak={streak}
                  completionRate={completionRate}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
