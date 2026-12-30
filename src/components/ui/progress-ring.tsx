"use client";

import { cn } from "@/lib/utils";

interface ProgressRingProps {
  /** 0–100 */
  percentage: number;
  /** Ring diameter in pixels (default 80) */
  size?: number;
  /** Stroke width (default 6) */
  strokeWidth?: number;
  className?: string;
  children?: React.ReactNode;
  /** Override the ring color (defaults to current primary) */
  color?: string;
}

/**
 * Circular progress ring used in the daily dashboard card.
 * Renders an accessible SVG ring with an optional inner label.
 */
export function ProgressRing({
  percentage,
  size = 80,
  strokeWidth = 6,
  className,
  children,
  color,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        aria-hidden="true"
        className="-rotate-90"
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="stroke-primary-light"
        />
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-500 ease-out"
          style={{
            stroke: color ?? "var(--color-primary)",
          }}
        />
      </svg>

      {/* Inner content (percentage label or custom children) */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        aria-label={`${clamped}% complete`}
      >
        {children ?? (
          <span className="text-sm font-semibold tabular text-primary-foreground">
            {clamped}%
          </span>
        )}
      </div>
    </div>
  );
}
