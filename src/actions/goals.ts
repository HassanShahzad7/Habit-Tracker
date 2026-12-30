"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient, getAuthUser } from "@/lib/supabase/server";
import { goalFormSchema } from "@/lib/validations";
import type { GoalFormValues, ActionResult } from "@/types";

export async function createGoal(
  values: GoalFormValues,
): Promise<ActionResult<{ goalId: string }>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const parsed = goalFormSchema.parse(values);
    const supabase = await createSupabaseServerClient();

    // Compute sort_order
    const { data: maxRow } = await supabase
      .from("goals")
      .select("sort_order")
      .eq("user_id", user.id)
      .order("sort_order", { ascending: false })
      .limit(1)
      .single();

    const sortOrder = maxRow ? maxRow.sort_order + 1 : 1;

    const { data: goal, error: goalError } = await supabase
      .from("goals")
      .insert({
        user_id: user.id,
        title: parsed.title,
        description: parsed.description ?? null,
        category: parsed.category,
        target_date: parsed.target_date ?? null,
        status: "active",
        sort_order: sortOrder,
      })
      .select("id")
      .single();

    if (goalError || !goal) {
      return { success: false, error: goalError?.message ?? "Failed to create goal" };
    }

    revalidatePath("/goals");
    return { success: true, data: { goalId: goal.id } };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function updateGoal(
  goalId: string,
  values: GoalFormValues,
): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const parsed = goalFormSchema.parse(values);
    const supabase = await createSupabaseServerClient();

    // Verify ownership
    const { data: existing, error: fetchError } = await supabase
      .from("goals")
      .select("id")
      .eq("id", goalId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !existing) {
      return { success: false, error: "Goal not found" };
    }

    const { error: updateError } = await supabase
      .from("goals")
      .update({
        title: parsed.title,
        description: parsed.description ?? null,
        category: parsed.category,
        target_date: parsed.target_date ?? null,
      })
      .eq("id", goalId)
      .eq("user_id", user.id);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    revalidatePath("/goals");
    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function toggleGoalComplete(
  goalId: string,
  completed: boolean,
): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("goals")
      .update({ status: completed ? "completed" : "active" })
      .eq("id", goalId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/goals");
    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function deleteGoal(goalId: string): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("goals")
      .delete()
      .eq("id", goalId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/goals");
    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}

export async function linkHabitToGoal(
  habitId: string,
  goalId: string | null,
): Promise<ActionResult<void>> {
  try {
    const user = await getAuthUser();
    if (!user) return { success: false, error: "Not authenticated" };

    const supabase = await createSupabaseServerClient();

    const { error } = await supabase
      .from("habits")
      .update({ goal_id: goalId })
      .eq("id", habitId)
      .eq("user_id", user.id);

    if (error) return { success: false, error: error.message };

    revalidatePath("/goals");
    revalidatePath("/habits");
    return { success: true, data: undefined };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return { success: false, error: message };
  }
}
