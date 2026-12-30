import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/supabase/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/profile/profile-form";

export const metadata = { title: "Settings" };

/** Returns up to 2 initials from a display name. */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.charAt(0) ?? "?").toUpperCase();
  return (
    (parts[0]?.charAt(0) ?? "") + (parts[parts.length - 1]?.charAt(0) ?? "")
  ).toUpperCase();
}

export default async function ProfilePage() {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  const initials = getInitials(profile.display_name);

  return (
    <div className="px-4 py-8 max-w-2xl mx-auto">
      {/* ── Page header ── */}
      <h1 className="text-2xl font-bold text-foreground mb-8">Settings</h1>

      {/* ── Avatar section ── */}
      <div className="flex items-center gap-4 mb-8 p-5 rounded-2xl border border-border bg-card">
        {/* Avatar circle with initials */}
        <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xl font-bold select-none shrink-0">
          {initials}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-foreground truncate">
            {profile.display_name}
          </p>
          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
          {/* Placeholder — photo upload not yet functional */}
          <button
            type="button"
            className="mt-1 text-xs text-primary hover:underline"
          >
            Change photo
          </button>
        </div>
      </div>

      {/* ── Profile form ── */}
      <ProfileForm
        initialValues={{
          display_name: profile.display_name,
          timezone: profile.timezone,
          week_start_day: profile.week_start_day,
          theme: profile.theme,
        }}
      />
    </div>
  );
}
