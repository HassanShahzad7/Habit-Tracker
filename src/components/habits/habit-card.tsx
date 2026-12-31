"use client";

import { Circle, type LucideIcon } from "lucide-react";
import * as LucideIcons from "lucide-react";
import { cn } from "@/lib/utils";
import type { HabitWithLog } from "@/types";
import { HabitCompletionButton } from "./habit-completion-button";
import { QuantitativeInput } from "./quantitative-input";
import { DailyProgressCard } from "@/components/shared/daily-progress-card";
import { EmptyState } from "@/components/shared/empty-state";
import { useTodayHabits } from "@/hooks/use-today-habits";

// ─── Icon renderer (module-level component for stable reference) ─────────────

interface HabitIconProps {
  name: string;
  color: string;
  size?: number;
}

function HabitIcon({ name, color, size = 22 }: HabitIconProps) {
  const icon = (LucideIcons as Record<string, unknown>)[name];
  if (typeof icon === "function") {
    const Comp = icon as LucideIcon;
    return <Comp size={size} style={{ color }} aria-hidden="true" />;
  }
  // Emoji or unknown string — render as text
  return (
    <span style={{ fontSize: size * 0.9, lineHeight: 1 }} aria-hidden="true">
      {name}
    </span>
  );
}

// ─── Completion helper ────────────────────────────────────────────────────────

function isHabitDone(habit: HabitWithLog): boolean {
  if (!habit.log) return false;
  if (habit.log.completed) return true;
  if (habit.target_value !== null && habit.log.value !== null) {
    return habit.log.value >= habit.target_value;
  }
  return false;
}

function targetDescription(habit: HabitWithLog): string | null {
  if (habit.target_value === null) return null;
  return habit.unit
    ? `${habit.target_value} ${habit.unit}`
    : String(habit.target_value);
}

// ─── HabitCard ────────────────────────────────────────────────────────────────

interface HabitCardProps {
  habit: HabitWithLog;
  isPending: boolean;
  onToggle: (habitId: string) => void;
  onUpdateValue: (habitId: string, value: number) => void;
}

export function HabitCard({
  habit,
  isPending,
  onToggle,
  onUpdateValue,
}: HabitCardProps) {
  const done = isHabitDone(habit);
  const target = targetDescription(habit);
  const isBoolean =
    habit.tracking_type === "boolean" || habit.tracking_type === "avoidance";
  const currentValue = habit.log?.value ?? 0;

  return (
    <div
      className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3"
      role="listitem"
    >
      {/* Icon box */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        style={{
          backgroundColor: `color-mix(in srgb, ${habit.color} 15%, transparent)`,
        }}
        aria-hidden="true"
      >
        <HabitIcon name={habit.icon} color={habit.color} />
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "font-medium text-sm truncate",
            done && isBoolean && "line-through opacity-50",
          )}
        >
          {habit.name}
        </p>
        {target && (
          <p className="text-xs text-muted-foreground mt-0.5">{target}</p>
        )}
      </div>

      {/* Completion control */}
      <div className="shrink-0">
        {isBoolean ? (
          <HabitCompletionButton
            completed={done}
            isPending={isPending}
            onToggle={() => onToggle(habit.id)}
            aria-label={
              done
                ? `Mark ${habit.name} incomplete`
                : `Mark ${habit.name} complete`
            }
          />
        ) : (
          <QuantitativeInput
            value={currentValue}
            target={habit.target_value}
            unit={habit.unit}
            isPending={isPending}
            onUpdate={(v) => onUpdateValue(habit.id, v)}
          />
        )}
      </div>
    </div>
  );
}

// ─── TodayHabitList (client wrapper with optimistic state) ────────────────────

interface TodayHabitListProps {
  initialHabits: HabitWithLog[];
  today: string;
  hasAnyHabits: boolean;
}

export function TodayHabitList({
  initialHabits,
  today,
  hasAnyHabits,
}: TodayHabitListProps) {
  const { habits, toggleCompletion, updateValue, isPending } = useTodayHabits(
    initialHabits,
    today,
  );

  const completed = habits.filter(isHabitDone).length;
  const total = habits.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const allDone = total > 0 && completed === total;

  if (!hasAnyHabits || total === 0) {
    return (
      <div className="mt-4">
        <EmptyState variant="no-habits" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Daily progress card */}
      <DailyProgressCard
        completed={completed}
        total={total}
        percentage={percentage}
      />

      {/* Section header */}
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">Today&apos;s Habits</h2>
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {completed}/{total}
        </span>
      </div>

      {/* All-done state */}
      {allDone ? (
        <EmptyState variant="all-done" />
      ) : (
        <div className="flex flex-col gap-3" role="list">
          {habits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              isPending={isPending}
              onToggle={toggleCompletion}
              onUpdateValue={updateValue}
            />
          ))}
        </div>
      )}
    </div>
  );
}
