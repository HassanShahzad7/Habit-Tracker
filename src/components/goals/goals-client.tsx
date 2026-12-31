"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { GoalCard } from "@/components/goals/goal-card";
import { GoalForm } from "@/components/goals/goal-form";
import type { Goal } from "@/types";

interface GoalsClientProps {
  activeGoals: Goal[];
  completedGoals: Goal[];
}

export function GoalsClient({ activeGoals, completedGoals }: GoalsClientProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  function openCreate() {
    setEditingGoal(null);
    setFormOpen(true);
  }

  function openEdit(goal: Goal) {
    setEditingGoal(goal);
    setFormOpen(true);
  }

  function handleClose() {
    setFormOpen(false);
    setEditingGoal(null);
  }

  const hasAny = activeGoals.length > 0 || completedGoals.length > 0;

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-foreground">My Goals</h1>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl bg-primary text-primary-foreground text-sm font-medium leading-none hover:bg-primary/80 transition-colors"
        >
          <Plus size={16} />
          Add goal
        </button>
      </div>

      {/* Empty state */}
      {!hasAny && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4 text-3xl" aria-hidden="true">
            🎯
          </div>
          <h2 className="text-base font-semibold text-foreground mb-1">No goals yet</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs">
            What do you want to achieve? Set a goal and build habits around it.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/80 transition-colors"
          >
            <Plus size={16} />
            Add your first goal
          </button>
        </div>
      )}

      {/* Active goals */}
      {activeGoals.length > 0 && (
        <section className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Active ({activeGoals.length})
          </h2>
          <div className="flex flex-col gap-3">
            {activeGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onEdit={openEdit} />
            ))}
          </div>
        </section>
      )}

      {/* Completed goals */}
      {completedGoals.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Completed ({completedGoals.length})
          </h2>
          <div className="flex flex-col gap-3">
            {completedGoals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onEdit={openEdit} />
            ))}
          </div>
        </section>
      )}

      {/* Form dialog */}
      {formOpen && (
        <GoalForm
          mode={editingGoal ? "edit" : "create"}
          goal={editingGoal ?? undefined}
          onClose={handleClose}
        />
      )}
    </>
  );
}
