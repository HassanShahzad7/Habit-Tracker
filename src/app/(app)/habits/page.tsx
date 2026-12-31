import Link from "next/link";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { getAuthUser, createSupabaseServerClient } from "@/lib/supabase/server";
import { CATEGORY_META } from "@/lib/constants";
import { HabitListItem } from "@/components/habits/habit-list-item";
import { cn } from "@/lib/utils";
import type { HabitWithSchedule } from "@/types";

export const metadata = { title: "Habits" };

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function HabitsPage({ searchParams }: PageProps) {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const { category: categoryFilter } = await searchParams;

  const supabase = await createSupabaseServerClient();

  // Fetch habits
  const { data: habits, error: habitsError } = await supabase
    .from("habits")
    .select("*")
    .eq("user_id", user.id)
    .is("archived_at", null)
    .order("sort_order", { ascending: true });

  if (habitsError) {
    console.error("Failed to fetch habits:", habitsError);
  }

  const habitsList = habits ?? [];

  // Fetch schedule versions for all habits
  const habitIds = habitsList.map((h) => h.id);
  const { data: scheduleVersions } = habitIds.length
    ? await supabase
        .from("habit_schedule_versions")
        .select("*")
        .in("habit_id", habitIds)
        .is("effective_until", null)
    : { data: [] };

  const versionsMap = new Map(
    (scheduleVersions ?? []).map((v) => [v.habit_id, v]),
  );

  // Build HabitWithSchedule list
  const habitsWithSchedule: HabitWithSchedule[] = habitsList
    .map((h) => {
      const sv = versionsMap.get(h.id);
      if (!sv) return null;
      return {
        ...h,
        schedule: {
          id: sv.id,
          frequency_type: sv.frequency_type,
          specific_days: sv.specific_days,
          times_per_week: sv.times_per_week,
          effective_from: sv.effective_from,
        },
      };
    })
    .filter((h): h is HabitWithSchedule => h !== null);

  // Determine which categories have habits
  const presentCategories = Array.from(
    new Set(habitsWithSchedule.map((h) => h.category)),
  );

  // Filter by category if provided
  const filtered = categoryFilter
    ? habitsWithSchedule.filter((h) => h.category === categoryFilter)
    : habitsWithSchedule;

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">My Habits</h1>
        <Link
          href="/habits/new"
          className={cn(
            "inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg",
            "bg-primary text-primary-foreground text-sm font-medium leading-none",
            "hover:bg-primary/80 transition-colors",
          )}
        >
          <Plus size={16} aria-hidden="true" />
          Add habit
        </Link>
      </div>

      {/* Category filters */}
      {presentCategories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          <Link
            href="/habits"
            className={cn(
              "inline-flex items-center shrink-0 h-8 px-3 rounded-full text-sm font-medium border transition-colors",
              !categoryFilter
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-background text-foreground border-border hover:border-primary/50",
            )}
          >
            All
          </Link>
          {presentCategories.map((cat) => {
            const meta = CATEGORY_META[cat] ?? CATEGORY_META.custom;
            const isActive = categoryFilter === cat;
            return (
              <Link
                key={cat}
                href={isActive ? "/habits" : `/habits?category=${cat}`}
                className={cn(
                  "inline-flex items-center shrink-0 h-8 px-3 rounded-full text-sm font-medium border transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover:border-primary/50",
                )}
              >
                {meta.label}
              </Link>
            );
          })}
        </div>
      )}

      {/* List or empty state */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <p className="text-muted-foreground text-sm">
            {categoryFilter
              ? "No habits in this category."
              : "No habits yet. Add your first habit."}
          </p>
          {!categoryFilter && (
            <Link
              href="/habits/new"
              className={cn(
                "inline-flex items-center gap-2 h-11 px-6 rounded-xl",
                "bg-primary text-primary-foreground text-sm font-semibold",
                "hover:bg-primary/80 transition-colors",
              )}
            >
              <Plus size={18} aria-hidden="true" />
              Add your first habit
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((habit) => (
            <HabitListItem key={habit.id} habit={habit} />
          ))}
        </div>
      )}
    </div>
  );
}
