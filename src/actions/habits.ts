"use server";

import { createSupabaseServerClient, getAuthUser } from "@/lib/supabase/server";
import { habitFormSchema } from "@/lib/validations";
import { todayInTimezone } from "@/lib/domain/dates";
import type { HabitFormValues, ActionResult } from "@/types";

export async function createHabit(
  values: HabitFormValues,
): Promise<ActionResult<{ habitId: string }>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const parsed = habitFormSchema.parse(values);
    const supabase = await createSupabaseServerClient();

    // Compute sort_order
    const { data: maxRow } = await supabase
      .from("habits")
      .select("sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .single();

    const sortOrder = maxRow ? maxRow.sort_order + 1 : 1;

    const { data: habit, error: habitError } = await supabase
      .from("habits")
      .insert({
        user_id: user.id,
        name: parsed.name,
        description: parsed.description ?? null,
        category: parsed.category,
        tracking_type: parsed.tracking_type,
        target_value: parsed.target_value ?? null,
        unit: parsed.unit ?? null,
        icon: parsed.icon,
        color: parsed.color,
        start_date: parsed.start_date,
        end_date: parsed.end_date ?? null,
        goal_id: parsed.goal_id ?? null,
        reminder_time: parsed.reminder_time ?? null,
        sort_order: sortOrder,
        archived_at: null,
      })
      .select("id")
      .single();

    if (habitError || !habit) {
      return { success: false, error: habitError?.message ?? "Failed to create habit" };
    }

    const { error: scheduleError } = await supabase
      .from("habit_schedule_versions")
      .insert({
        habit_id: habit.id,
        user_id: user.id,
        frequency_type: parsed.frequency_type,
        specific_days: parsed.specific_days,
        times_per_week: parsed.times_per_week ?? null,
        effective_from: parsed.start_date,
        effective_until: null,
      });

    if (scheduleError) {
      return { success: false, error: scheduleError.message };
    }

    return { success: true, data: { habitId: habit.id } };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function updateHabit(
  habitId: string,
  values: HabitFormValues,
): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const parsed = habitFormSchema.parse(values);
    const supabase = await createSupabaseServerClient();

    // Verify ownership
    const { data: existing, error: fetchError } = await supabase
      .from("habits")
      .select("id")
      .eq("id", habitId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !existing) {
      return { success: false, error: "Habit not found" };
    }

    const { error: habitError } = await supabase
      .from("habits")
      .update({
        name: parsed.name,
        description: parsed.description ?? null,
        category: parsed.category,
        tracking_type: parsed.tracking_type,
        target_value: parsed.target_value ?? null,
        unit: parsed.unit ?? null,
        icon: parsed.icon,
        color: parsed.color,
        start_date: parsed.start_date,
        end_date: parsed.end_date ?? null,
        goal_id: parsed.goal_id ?? null,
        reminder_time: parsed.reminder_time ?? null,
      })
      .eq("id", habitId)
      .eq("user_id", user.id);

    if (habitError) {
      return { success: false, error: habitError.message };
    }

    // Handle schedule version update
    const { data: currentVersion } = await supabase
      .from("habit_schedule_versions")
      .select("*")
      .eq("habit_id", habitId)
      .is("effective_until", null)
      .single();

    // Get local today using the user's timezone (avoids UTC-date mismatch)
    const { data: profile } = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .single();
    const timezone = profile?.timezone ?? "UTC";
    const today = todayInTimezone(timezone);

    if (currentVersion) {
      const scheduleChanged =
        currentVersion.frequency_type !== parsed.frequency_type;

      if (scheduleChanged) {
        // Close the current version
        await supabase
          .from("habit_schedule_versions")
          .update({ effective_until: today })
          .eq("id", currentVersion.id);

        // Insert new version starting today
        const { error: newVersionError } = await supabase
          .from("habit_schedule_versions")
          .insert({
            habit_id: habitId,
            user_id: user.id,
            frequency_type: parsed.frequency_type,
            specific_days: parsed.specific_days,
            times_per_week: parsed.times_per_week ?? null,
            effective_from: today,
            effective_until: null,
          });

        if (newVersionError) {
          return { success: false, error: newVersionError.message };
        }
      } else {
        // Same frequency type — update days/times and sync effective_from with
        // start_date so that habits created with the wrong UTC date get corrected.
        await supabase
          .from("habit_schedule_versions")
          .update({
            specific_days: parsed.specific_days,
            times_per_week: parsed.times_per_week ?? null,
            effective_from: parsed.start_date,
          })
          .eq("id", currentVersion.id);
      }
    } else {
      // No existing schedule version — create one
      const { error: newVersionError } = await supabase
        .from("habit_schedule_versions")
        .insert({
          habit_id: habitId,
          user_id: user.id,
          frequency_type: parsed.frequency_type,
          specific_days: parsed.specific_days,
          times_per_week: parsed.times_per_week ?? null,
          effective_from: parsed.start_date,
          effective_until: null,
        });

      if (newVersionError) {
        return { success: false, error: newVersionError.message };
      }
    }

    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function archiveHabit(habitId: string): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("habits")
      .update({ archived_at: new Date().toISOString() })
      .eq("id", habitId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message };

    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function deleteHabit(habitId: string): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("habits")
      .delete()
      .eq("id", habitId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message };

    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}
