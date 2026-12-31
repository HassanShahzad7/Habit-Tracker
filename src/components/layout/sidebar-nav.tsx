"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, List, Target, BarChart2, User, CheckCircle, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/actions/auth";

const NAV_ITEMS = [
  { href: "/today",    label: "Today",    Icon: Home },
  { href: "/habits",   label: "Habits",   Icon: List },
  { href: "/goals",    label: "Goals",    Icon: Target },
  { href: "/insights", label: "Insights", Icon: BarChart2 },
  { href: "/profile",  label: "Profile",  Icon: User },
] as const;

interface SidebarNavProps {
  displayName: string;
}

/**
 * Desktop sidebar navigation — hidden on mobile (shown on md+).
 */
export function SidebarNav({ displayName }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <aside
      aria-label="Main navigation"
      className={cn(
        "hidden md:flex",
        "fixed left-0 top-0 h-full w-64",
        "flex-col border-r border-border bg-sidebar z-40",
      )}
    >
      {/* Brand */}
      <div className="px-6 py-6 border-b border-sidebar-border">
        <Link href="/today" className="flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary flex-shrink-0">
            <CheckCircle size={18} className="text-primary-foreground" aria-hidden="true" />
          </div>
          <span className="font-semibold text-sidebar-foreground text-lg leading-none">
            Fix Your Habits
          </span>
        </Link>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const isActive =
            href === "/today"
              ? pathname === "/today" || pathname === "/"
              : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl",
                "text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-primary",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2 : 1.75}
                aria-hidden="true"
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User info + sign out at bottom */}
      <div className="px-4 py-4 border-t border-sidebar-border space-y-1">
        <Link
          href="/profile"
          className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-sidebar-accent/60 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-primary">
              {displayName.charAt(0).toUpperCase() || "U"}
            </span>
          </div>
          <span className="text-sm font-medium text-sidebar-foreground truncate">
            {displayName || "My Account"}
          </span>
        </Link>
        <form action={async () => { await signOut(); }}>
          <button
            type="submit"
            className={cn(
              "flex w-full items-center gap-3 px-2 py-2 rounded-xl",
              "text-sm font-medium text-sidebar-foreground",
              "hover:bg-sidebar-accent/60 hover:text-destructive transition-colors",
            )}
          >
            <LogOut size={18} aria-hidden="true" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
