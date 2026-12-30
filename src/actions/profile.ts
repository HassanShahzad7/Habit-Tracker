"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, getAuthUser } from "@/lib/supabase/server";
import { profileUpdateSchema } from "@/lib/validations";
import type { ProfileUpdateSchema } from "@/lib/validations";
import type { ActionResult } from "@/types";

/**
 * Updates the authenticated user's profile settings.
 * Updates display_name, timezone, week_start_day, and theme in the profiles table.
 */
export async function updateProfile(
  values: ProfileUpdateSchema,
): Promise<ActionResult<void>> {
  const user = await getAuthUser();
  if (!user) return { success: false, error: "Not authenticated" };

  const parsed = profileUpdateSchema.safeParse(values);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.display_name,
      timezone: parsed.data.timezone,
      week_start_day: parsed.data.week_start_day,
      theme: parsed.data.theme,
    })
    .eq("id", user.id);

  if (error) return { success: false, error: "Failed to update profile" };

  revalidatePath("/profile");
  return { success: true, data: undefined };
}

/**
 * Deletes the current user's account.
 *
 * TODO: Actual deletion of the auth.users row requires a service-role key and
 * should be done via a secure API route (e.g. /api/account/delete) that uses
 * the Supabase admin client. For now we just sign the user out and redirect.
 */
export async function deleteAccount(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/?deleted=true");
}
