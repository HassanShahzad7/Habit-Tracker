import Link from "next/link";
import { PlusCircle } from "lucide-react";

interface EmptyStateProps {
  variant: "no-habits" | "all-done";
}

export function EmptyState({ variant }: EmptyStateProps) {
  if (variant === "all-done") {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <span className="text-5xl" role="img" aria-label="Party popper">
          🎉
        </span>
        <div>
          <p className="text-lg font-semibold">All done for today!</p>
          <p className="text-sm text-muted-foreground mt-1">
            Great work. You&apos;ve completed all your habits.
          </p>
        </div>
        <Link
          href="/insights"
          className="text-primary text-sm font-medium hover:underline underline-offset-4"
        >
          See your progress
        </Link>
      </div>
    );
  }

  // no-habits variant
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
        <PlusCircle size={28} className="text-muted-foreground" />
      </div>
      <div>
        <p className="text-lg font-semibold">No habits yet</p>
        <p className="text-sm text-muted-foreground mt-1">
          Start building better habits today.
        </p>
      </div>
      <Link
        href="/habits/new"
        className="bg-primary text-primary-foreground px-5 py-2.5 rounded-xl text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Add your first habit
      </Link>
    </div>
  );
}
