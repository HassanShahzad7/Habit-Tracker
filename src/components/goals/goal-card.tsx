"use client";

import { useState } from "react";
import { MoreVertical, Pencil, Trash2, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_META } from "@/lib/constants";
import { toggleGoalComplete, deleteGoal } from "@/actions/goals";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { Goal } from "@/types";

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
}

function formatTargetDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const d = new Date(isoDate + "T00:00:00Z");
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

export function GoalCard({ goal, onEdit }: GoalCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const isCompleted = goal.status === "completed";
  const categoryMeta = CATEGORY_META[goal.category] ?? CATEGORY_META.custom;
  const targetDate = formatTargetDate(goal.target_date);

  async function handleToggle() {
    setIsToggling(true);
    await toggleGoalComplete(goal.id, !isCompleted);
    setIsToggling(false);
  }

  async function handleDelete() {
    await deleteGoal(goal.id);
    setConfirmOpen(false);
  }

  return (
    <>
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* Main row */}
        <div className="flex items-start gap-3 p-4">
          {/* Completion checkbox */}
          <button
            type="button"
            aria-label={isCompleted ? `Mark "${goal.title}" active` : `Mark "${goal.title}" complete`}
            onClick={handleToggle}
            disabled={isToggling}
            className={cn(
              "mt-0.5 w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors",
              isCompleted
                ? "bg-primary border-primary"
                : "border-muted-foreground hover:border-primary",
              isToggling && "opacity-50 cursor-not-allowed",
            )}
          >
            {isCompleted && (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3 h-3 text-primary-foreground"
                aria-hidden="true"
              >
                <polyline points="2,6 5,9 10,3" />
              </svg>
            )}
          </button>

          {/* Clickable content area */}
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="flex-1 min-w-0 text-left"
          >
            <p
              className={cn(
                "font-medium text-sm",
                isCompleted && "line-through opacity-60",
              )}
            >
              {goal.title}
            </p>
            {!expanded && goal.description && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                {goal.description}
              </p>
            )}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                  categoryMeta.bgClass,
                  categoryMeta.textClass,
                )}
              >
                {categoryMeta.label}
              </span>
              {targetDate && (
                <span className="text-xs text-muted-foreground">{targetDate}</span>
              )}
            </div>
          </button>

          {/* Chevron + kebab */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
              aria-label={expanded ? "Collapse" : "Expand"}
            >
              <ChevronDown
                size={15}
                className={cn(
                  "transition-transform duration-200",
                  expanded && "rotate-180",
                )}
              />
            </button>
            <div className="relative">
              <button
                type="button"
                aria-label="Goal options"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
              >
                <MoreVertical size={16} />
              </button>
              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="absolute right-0 top-8 z-20 bg-card border border-border rounded-xl shadow-lg py-1 min-w-[120px]">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(goal);
                      }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setConfirmOpen(true);
                      }}
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Expanded detail panel */}
        {expanded && (
          <div className="border-t border-border px-4 py-3 space-y-2 bg-muted/30">
            {goal.description ? (
              <p className="text-sm text-muted-foreground">{goal.description}</p>
            ) : (
              <p className="text-sm text-muted-foreground/60 italic">No description</p>
            )}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onEdit(goal)}
                className={cn(
                  "inline-flex h-7 items-center gap-1.5 px-3 rounded-md text-xs font-medium",
                  "border border-border bg-background hover:bg-muted transition-colors",
                )}
              >
                <Pencil size={12} aria-hidden="true" />
                Edit goal
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete goal?"
        description={`"${goal.title}" will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </>
  );
}
