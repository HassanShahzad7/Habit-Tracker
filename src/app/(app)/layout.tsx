/**
 * App shell layout — wraps all authenticated pages.
 * Verifies the user is authenticated (middleware also guards this)
 * and renders the navigation + content area.
 */
import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/supabase/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/layout/bottom-nav";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { InstallBanner } from "@/components/pwa/install-banner";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthUser();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Redirect to onboarding if not completed
  if (profile && !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <SidebarNav displayName={profile?.display_name ?? ""} />

      {/* Main content — full height, padded for bottom nav on mobile */}
      <main className="flex-1 pb-20 md:pb-0 md:pl-64 min-h-screen">
        {children}
      </main>

      {/* Mobile bottom navigation */}
      <BottomNav />

      {/* PWA install prompt banner */}
      <InstallBanner />
    </div>
  );
}
