import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

/**
 * Server-side Supabase client for Server Components and Server Actions.
 * Uses the req-scoped cookie store from `next/headers`.
 * Always call this inside an async Server Component or Server Action.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // setAll is a no-op in Server Components (read-only cookie store).
            // The middleware handles the actual Set-Cookie headers. This is
            // expected and not an error — Supabase SSR logs a warning which is
            // suppressed here because we have the middleware in place.
          }
        },
      },
    },
  );
}

/**
 * Returns the authenticated user or null.
 * Prefer this over getSession() — getUser() re-validates with Supabase Auth
 * and is safe against stale tokens stored in cookies.
 */
export async function getAuthUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) return null;
  return user;
}
