import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAuthUser, createSupabaseServerClient } from "@/lib/supabase/server";
import { HabitForm } from "@/components/habits/habit-form";
import type { HabitFormValues } from "@/types";

export const metadata = { title: "Edit Habit" };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditHabitPage({ params }: PageProps) {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const { id } = await params;

  const supabase = await createSupabaseServerClient();

  const { data: habit, error: habitError } = await supabase
    .from("habits")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (habitError || !habit) {
    notFound();
  }

  const { data: scheduleVersion } = await supabase
    .from("habit_schedule_versions")
    .select("*")
    .eq("habit_id", id)
    .is("effective_until", null)
    .single();

  const initialValues: Partial<HabitFormValues> = {
    name: habit.name,
    description: habit.description ?? undefined,
    category: habit.category,
    icon: habit.icon,
    color: habit.color,
    tracking_type: habit.tracking_type,
    target_value: habit.target_value ?? undefined,
    unit: habit.unit ?? undefined,
    start_date: habit.start_date,
    end_date: habit.end_date ?? undefined,
    goal_id: habit.goal_id ?? undefined,
    reminder_time: habit.reminder_time ?? undefined,
    frequency_type: scheduleVersion?.frequency_type ?? "daily",
    specific_days: scheduleVersion?.specific_days ?? [],
    times_per_week: scheduleVersion?.times_per_week ?? undefined,
  };

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/habits"
          className="p-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Back to habits"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-foreground">Edit Habit</h1>
      </div>

      <HabitForm mode="edit" initialValues={initialValues} habitId={id} />
    </div>
  );
}
