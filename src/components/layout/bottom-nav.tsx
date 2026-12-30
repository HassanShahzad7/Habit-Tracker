"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, List, Target, BarChart2, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/today",    label: "Today",    Icon: Home },
  { href: "/habits",   label: "Habits",   Icon: List },
  { href: "/goals",    label: "Goals",    Icon: Target },
  { href: "/insights", label: "Insights", Icon: BarChart2 },
  { href: "/profile",  label: "Profile",  Icon: User },
] as const;

/**
 * Fixed bottom navigation bar — mobile only (hidden on md+).
 * Respects iOS safe-area-inset-bottom.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main navigation"
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50",
        "flex md:hidden",
        "bg-card border-t border-border",
        "pb-safe",
      )}
    >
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
              "flex-1 flex flex-col items-center justify-center gap-1",
              "py-3 min-h-[56px]",
              "text-xs font-medium transition-colors duration-150",
              "tap-highlight-transparent select-none",
              isActive
                ? "text-primary"
                : "text-muted-foreground hover:text-foreground",
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon
              size={22}
              strokeWidth={isActive ? 2 : 1.75}
              aria-hidden="true"
            />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
