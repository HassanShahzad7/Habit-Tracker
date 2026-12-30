"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, getAuthUser } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

export async function upsertHabitLog(input: {
  habitId: string;
  loggedDate: string; // YYYY-MM-DD
  completed?: boolean;
  value?: number;
  notes?: string;
}): Promise<ActionResult<void>> {
  // 1. Validate loggedDate is not in the future (UTC comparison with 1-day buffer for TZ)
  const tomorrowUtc = new Date();
  tomorrowUtc.setUTCDate(tomorrowUtc.getUTCDate() + 1);
  const tomorrowStr = tomorrowUtc.toISOString().slice(0, 10);
  if (input.loggedDate >= tomorrowStr) {
    return { success: false, error: "Cannot log habits for future dates" };
  }

  // 2. Verify authenticated
  const user = await getAuthUser();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const supabase = await createSupabaseServerClient();

  // 3. Verify habit belongs to user and get snapshot fields
  const { data: habit, error: habitError } = await supabase
    .from("habits")
    .select("user_id, target_value, unit")
    .eq("id", input.habitId)
    .single();

  if (habitError || !habit) {
    return { success: false, error: "Habit not found" };
  }

  if (habit.user_id !== user.id) {
    return { success: false, error: "Unauthorized" };
  }

  // 4 & 5. Upsert the log (conflict on habit_id + logged_date)
  const { error: upsertError } = await supabase.from("habit_logs").upsert(
    {
      habit_id: input.habitId,
      user_id: user.id,
      logged_date: input.loggedDate,
      completed: input.completed ?? false,
      value: input.value ?? null,
      notes: input.notes ?? null,
      target_snapshot: habit.target_value,
      unit_snapshot: habit.unit,
    },
    { onConflict: "habit_id,logged_date" },
  );

  if (upsertError) {
    return { success: false, error: upsertError.message };
  }

  revalidatePath("/today");
  return { success: true as const, data: undefined };
}

export async function deleteHabitLog(input: {
  habitId: string;
  loggedDate: string;
}): Promise<ActionResult<void>> {
  const user = await getAuthUser();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const supabase = await createSupabaseServerClient();

  // Verify habit belongs to user
  const { data: habit, error: habitError } = await supabase
    .from("habits")
    .select("user_id")
    .eq("id", input.habitId)
    .single();

  if (habitError || !habit) {
    return { success: false, error: "Habit not found" };
  }

  if (habit.user_id !== user.id) {
    return { success: false, error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("habit_logs")
    .delete()
    .eq("habit_id", input.habitId)
    .eq("logged_date", input.loggedDate)
    .eq("user_id", user.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/today");
  return { success: true as const, data: undefined };
}
