"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuantitativeInputProps {
  value: number;
  target: number | null;
  unit: string | null;
  isPending?: boolean;
  onUpdate: (value: number) => void;
}

export function QuantitativeInput({
  value,
  target,
  unit,
  isPending,
  onUpdate,
}: QuantitativeInputProps) {
  // Local state for instant feedback while debounce fires
  const [localValue, setLocalValue] = useState(value);
  const [prevValue, setPrevValue] = useState(value);
  // Sync when parent prop changes (after server revalidation) — React-recommended pattern
  if (prevValue !== value) {
    setPrevValue(value);
    setLocalValue(value);
  }
  const isComplete = target !== null && localValue >= target;

  // Removed useEffect sync — handled above during render

  function handleChange(newValue: number) {
    const clamped = Math.max(0, newValue);
    setLocalValue(clamped);
    onUpdate(clamped);
  }

  const displayValue = unit ? `${localValue} ${unit}` : String(localValue);

  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        onClick={() => handleChange(localValue - 1)}
        disabled={isPending || localValue <= 0}
        aria-label="Decrease"
        className={cn(
          "w-7 h-7 rounded-full border border-border flex items-center justify-center",
          "hover:bg-muted transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          "disabled:opacity-40 disabled:cursor-not-allowed",
        )}
      >
        <Minus size={12} aria-hidden="true" />
      </button>

      <span
        className="text-sm font-medium tabular-nums min-w-[3rem] text-center"
        aria-live="polite"
        aria-atomic="true"
      >
        {displayValue}
      </span>

      <button
        onClick={() => handleChange(localValue + 1)}
        disabled={isPending}
        aria-label="Increase"
        className={cn(
          "w-7 h-7 rounded-full border border-border flex items-center justify-center",
          "hover:bg-muted transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          "disabled:opacity-40 disabled:cursor-not-allowed",
        )}
      >
        <Plus size={12} aria-hidden="true" />
      </button>

      {isComplete && (
        <span
          className="text-xs font-semibold text-green-600 dark:text-green-400 ml-0.5"
          aria-label="Target reached"
        >
          ✓
        </span>
      )}
    </div>
  );
}
