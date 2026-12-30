"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { goalFormSchema } from "@/lib/validations";
import { CATEGORY_META } from "@/lib/constants";
import { createGoal, updateGoal } from "@/actions/goals";
import type { GoalFormValues, Goal } from "@/types";

interface GoalFormProps {
  mode: "create" | "edit";
  goal?: Goal;
  onClose: () => void;
}

function getDefaultValues(goal?: Goal): GoalFormValues {
  if (goal) {
    return {
      title: goal.title,
      description: goal.description ?? "",
      category: goal.category,
      target_date: goal.target_date ?? undefined,
    };
  }
  return {
    title: "",
    description: "",
    category: "health",
    target_date: undefined,
  };
}

export function GoalForm({ mode, goal, onClose }: GoalFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: getDefaultValues(goal),
  });

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  async function onSubmit(values: GoalFormValues) {
    setSubmitError(null);
    const result =
      mode === "create"
        ? await createGoal(values)
        : await updateGoal(goal!.id, values);

    if (result.success) {
      onClose();
    } else {
      setSubmitError(result.error);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === "create" ? "Add goal" : "Edit goal"}
        className={cn(
          "fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2",
          "w-[min(90vw,480px)] max-h-[90vh] overflow-y-auto",
          "bg-card rounded-2xl shadow-xl",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-base font-semibold text-foreground">
            {mode === "create" ? "Add goal" : "Edit goal"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          {/* Title */}
          <div className="space-y-1.5">
            <label htmlFor="goal-title" className="block text-sm font-medium text-foreground">
              Title <span className="text-destructive">*</span>
            </label>
            <input
              id="goal-title"
              {...register("title")}
              placeholder="e.g. Run a marathon"
              autoFocus
              className={cn(
                "w-full h-10 rounded-lg border bg-background px-3 text-sm",
                "placeholder:text-muted-foreground outline-none",
                "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
                errors.title ? "border-destructive" : "border-border",
              )}
            />
            {errors.title && (
              <p className="text-xs text-destructive">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label htmlFor="goal-desc" className="block text-sm font-medium text-foreground">
              Description
            </label>
            <textarea
              id="goal-desc"
              {...register("description")}
              rows={3}
              maxLength={1000}
              placeholder="What does achieving this goal mean to you? (optional)"
              className={cn(
                "w-full rounded-lg border bg-background px-3 py-2 text-sm resize-none",
                "placeholder:text-muted-foreground outline-none",
                "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors border-border",
              )}
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label htmlFor="goal-category" className="block text-sm font-medium text-foreground">
              Category <span className="text-destructive">*</span>
            </label>
            <select
              id="goal-category"
              {...register("category")}
              className={cn(
                "w-full h-10 rounded-lg border bg-background px-3 text-sm",
                "outline-none appearance-none",
                "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
                errors.category ? "border-destructive" : "border-border",
              )}
            >
              {Object.entries(CATEGORY_META).map(([key, meta]) => (
                <option key={key} value={key}>
                  {meta.label}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="text-xs text-destructive">{errors.category.message}</p>
            )}
          </div>

          {/* Target date */}
          <div className="space-y-1.5">
            <label htmlFor="goal-date" className="block text-sm font-medium text-foreground">
              Target date <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              id="goal-date"
              type="date"
              {...register("target_date")}
              className={cn(
                "w-full h-10 rounded-lg border bg-background px-3 text-sm",
                "outline-none",
                "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
                errors.target_date ? "border-destructive" : "border-border",
              )}
            />
            {errors.target_date && (
              <p className="text-xs text-destructive">{errors.target_date.message}</p>
            )}
          </div>

          {/* Error */}
          {submitError && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              {submitError}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={cn(
                "flex-1 h-10 rounded-xl border border-border",
                "text-sm font-medium text-foreground",
                "hover:bg-muted transition-colors",
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={cn(
                "flex-1 h-10 rounded-xl bg-primary text-primary-foreground",
                "text-sm font-semibold transition-colors",
                "hover:bg-primary/80 disabled:opacity-60 disabled:cursor-not-allowed",
              )}
            >
              {isSubmitting
                ? mode === "create" ? "Adding…" : "Saving…"
                : mode === "create" ? "Add goal" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}
