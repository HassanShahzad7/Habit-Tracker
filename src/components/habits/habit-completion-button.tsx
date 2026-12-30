"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface HabitCompletionButtonProps {
  completed: boolean;
  isPending?: boolean;
  onToggle: () => void;
  "aria-label"?: string;
}

export function HabitCompletionButton({
  completed,
  isPending,
  onToggle,
  "aria-label": ariaLabel,
}: HabitCompletionButtonProps) {
  return (
    <button
      onClick={onToggle}
      disabled={isPending}
      aria-label={ariaLabel ?? (completed ? "Mark incomplete" : "Mark complete")}
      aria-pressed={completed}
      className={cn(
        "w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        completed
          ? "bg-primary"
          : "border-2 border-border hover:border-primary",
        isPending && "opacity-50 cursor-not-allowed",
      )}
    >
      {completed && (
        <Check
          size={14}
          strokeWidth={3}
          className="text-primary-foreground"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
