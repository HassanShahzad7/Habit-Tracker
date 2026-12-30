"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient, getAuthUser } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

// ─── Zod schemas ──────────────────────────────────────────────────────────────

const signInSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

const signUpSchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name is too long"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

// ─── Actions ──────────────────────────────────────────────────────────────────

/**
 * Signs the user in with email + password.
 * On success, redirects to /today.
 * On failure, returns an error message safe to display to the user.
 */
export async function signIn(
  prevState: ActionResult<void>,
  formData: FormData,
): Promise<ActionResult<void>> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { success: false, error: "Invalid email or password" };
  }

  redirect("/today");
}

/**
 * Creates a new account with name, email and password.
 * On success, redirects to /onboarding.
 * On failure, returns a generic error safe to display.
 */
export async function signUp(
  prevState: ActionResult<void>,
  formData: FormData,
): Promise<ActionResult<void>> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid input",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
    },
  });

  if (error) {
    return { success: false, error: "Failed to create account. Please try again." };
  }

  redirect("/onboarding");
}

/**
 * Signs the current user out and redirects to the home page.
 */
export async function signOut(): Promise<ActionResult<void>> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

/**
 * Marks onboarding as completed for the current user.
 * Called by the OnboardingFlow component before navigating away.
 */
export async function completeOnboarding(): Promise<ActionResult<void>> {
  const user = await getAuthUser();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("profiles")
    .update({ onboarding_completed: true })
    .eq("id", user.id);

  if (error) {
    return { success: false, error: "Failed to complete onboarding" };
  }

  return { success: true, data: undefined };
}
