"use client";

import { useOptimistic, useTransition, useRef } from "react";
import { upsertHabitLog, deleteHabitLog } from "@/actions/habit-logs";
import type { HabitWithLog } from "@/types";

type OptimisticAction =
  | { type: "toggle"; habitId: string }
  | { type: "updateValue"; habitId: string; value: number };

function reducer(
  state: HabitWithLog[],
  action: OptimisticAction,
): HabitWithLog[] {
  return state.map((habit) => {
    if (habit.id !== action.habitId) return habit;

    if (action.type === "toggle") {
      const isCompleted = habit.log?.completed ?? false;
      if (isCompleted) {
        return { ...habit, log: null };
      }
      return {
        ...habit,
        log: {
          id: "optimistic",
          logged_date: "",
          value: null,
          completed: true,
          notes: null,
          target_snapshot: habit.target_value,
          unit_snapshot: habit.unit,
        },
      };
    }

    if (action.type === "updateValue") {
      const isComplete =
        habit.target_value !== null && action.value >= habit.target_value;
      return {
        ...habit,
        log: {
          id: habit.log?.id ?? "optimistic",
          logged_date: habit.log?.logged_date ?? "",
          value: action.value,
          completed: isComplete,
          notes: habit.log?.notes ?? null,
          target_snapshot: habit.target_value,
          unit_snapshot: habit.unit,
        },
      };
    }

    return habit;
  });
}

export function useTodayHabits(initialHabits: HabitWithLog[], today: string) {
  const [optimisticHabits, addOptimistic] = useOptimistic(
    initialHabits,
    reducer,
  );
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function toggleCompletion(habitId: string) {
    // Read current optimistic state to determine action direction
    const currentHabit = optimisticHabits.find((h) => h.id === habitId);
    const wasCompleted = currentHabit?.log?.completed ?? false;

    startTransition(async () => {
      addOptimistic({ type: "toggle", habitId });
      if (wasCompleted) {
        await deleteHabitLog({ habitId, loggedDate: today });
      } else {
        await upsertHabitLog({ habitId, loggedDate: today, completed: true });
      }
    });
  }

  function updateValue(habitId: string, value: number) {
    // Optimistically update immediately and keep transition pending through debounce + save
    startTransition(async () => {
      addOptimistic({ type: "updateValue", habitId, value });
      await new Promise<void>((resolve) => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
          await upsertHabitLog({
            habitId,
            loggedDate: today,
            value,
            completed: false,
          });
          resolve();
        }, 500);
      });
    });
  }

  return { habits: optimisticHabits, toggleCompletion, updateValue, isPending };
}
