"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Hash,
  Clock,
  XCircle,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { habitFormSchema } from "@/lib/validations";
import { CATEGORY_META } from "@/lib/constants";
import { createHabit, updateHabit } from "@/actions/habits";
import type { HabitFormValues } from "@/types";

// ─── Constants ────────────────────────────────────────────────────────────────

const TRACKING_OPTIONS = [
  {
    value: "boolean" as const,
    label: "One and done",
    description: "Mark as complete each day",
    Icon: CheckCircle,
  },
  {
    value: "quantitative" as const,
    label: "Count something",
    description: "Track a number (reps, pages…)",
    Icon: Hash,
  },
  {
    value: "duration" as const,
    label: "Track time",
    description: "Track minutes or hours",
    Icon: Clock,
  },
  {
    value: "avoidance" as const,
    label: "Avoid a habit",
    description: "Resist a negative behavior",
    Icon: XCircle,
  },
] as const;

const DAY_LABELS = [
  { label: "M", value: 1 },
  { label: "T", value: 2 },
  { label: "W", value: 3 },
  { label: "T", value: 4 },
  { label: "F", value: 5 },
  { label: "S", value: 6 },
  { label: "S", value: 0 },
] as const;

const ICON_OPTIONS = [
  "🏃", "💪", "🧘", "📚", "✍️", "🎵", "🍎", "💧",
  "😴", "🧹", "🌿", "🏋️", "🎯", "💊", "🚶", "🧠",
];

function getTodayISO(): string {
  const now = new Date();
  // Use local date methods — toISOString() returns UTC which can be a different day
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// ─── Default values ───────────────────────────────────────────────────────────

function getDefaultValues(initial?: Partial<HabitFormValues>): HabitFormValues {
  return {
    name: "",
    description: "",
    category: "health",
    icon: "🏃",
    color: "#245C46",
    tracking_type: "boolean",
    target_value: undefined,
    unit: "",
    start_date: getTodayISO(),
    end_date: undefined,
    goal_id: undefined,
    reminder_time: undefined,
    frequency_type: "daily",
    specific_days: [],
    times_per_week: undefined,
    ...initial,
  };
}

// ─── Props ────────────────────────────────────────────────────────────────────

type HabitFormProps =
  | { mode: "create"; initialValues?: Partial<HabitFormValues>; habitId?: never }
  | { mode: "edit"; initialValues: Partial<HabitFormValues>; habitId: string };

// ─── Component ────────────────────────────────────────────────────────────────

export function HabitForm({ mode, initialValues, habitId }: HabitFormProps) {
  const router = useRouter();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<HabitFormValues>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: getDefaultValues(initialValues),
  });

  const trackingType = watch("tracking_type");
  const frequencyType = watch("frequency_type");
  const specificDays = watch("specific_days");
  const timesPerWeek = watch("times_per_week");
  const descriptionValue = watch("description") ?? "";
  const selectedCategory = watch("category");
  const selectedIcon = watch("icon");
  const selectedColor = watch("color");

  const needsTarget = trackingType === "quantitative" || trackingType === "duration";

  async function onSubmit(values: HabitFormValues) {
    setSubmitError(null);
    const result =
      mode === "create"
        ? await createHabit(values)
        : await updateHabit(habitId!, values);

    if (result.success) {
      router.push("/habits");
    } else {
      setSubmitError(result.error);
    }
  }

  function toggleDay(day: number) {
    const current = specificDays ?? [];
    if (current.includes(day)) {
      setValue("specific_days", current.filter((d) => d !== day), {
        shouldValidate: true,
      });
    } else {
      setValue("specific_days", [...current, day], { shouldValidate: true });
    }
  }

  function incrementTimes() {
    const current = timesPerWeek ?? 1;
    if (current < 7) setValue("times_per_week", current + 1, { shouldValidate: true });
  }

  function decrementTimes() {
    const current = timesPerWeek ?? 1;
    if (current > 1) setValue("times_per_week", current - 1, { shouldValidate: true });
  }

  // Unique colors from CATEGORY_META
  const colorSwatches = Object.values(CATEGORY_META).map((m) => m.color);
  const uniqueColors = Array.from(new Set(colorSwatches));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-24">
      {/* ─── Basic Info ─────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-foreground">Basic info</h2>

        {/* Name */}
        <div className="space-y-1.5">
          <label htmlFor="habit-name" className="block text-sm font-medium text-foreground">
            Name <span className="text-destructive">*</span>
          </label>
          <input
            id="habit-name"
            {...register("name")}
            placeholder="e.g. Morning run"
            className={cn(
              "w-full h-10 rounded-lg border bg-background px-3 text-sm",
              "placeholder:text-muted-foreground outline-none",
              "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
              errors.name ? "border-destructive" : "border-border",
            )}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label htmlFor="habit-desc" className="block text-sm font-medium text-foreground">
            Description
          </label>
          <textarea
            id="habit-desc"
            {...register("description")}
            rows={3}
            maxLength={500}
            placeholder="What is this habit about? (optional)"
            className={cn(
              "w-full rounded-lg border bg-background px-3 py-2 text-sm resize-none",
              "placeholder:text-muted-foreground outline-none",
              "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
              "border-border",
            )}
          />
          <p className="text-xs text-muted-foreground text-right">
            {descriptionValue.length}/500
          </p>
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <label htmlFor="habit-category" className="block text-sm font-medium text-foreground">
            Category <span className="text-destructive">*</span>
          </label>
          <select
            id="habit-category"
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
      </section>

      {/* ─── Tracking Type ──────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-foreground">Tracking type</h2>

        <Controller
          control={control}
          name="tracking_type"
          render={({ field }) => (
            <div className="grid grid-cols-2 gap-3">
              {TRACKING_OPTIONS.map(({ value, label, description, Icon }) => {
                const isSelected = field.value === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => field.onChange(value)}
                    className={cn(
                      "cursor-pointer border-2 rounded-xl p-3 flex gap-2 items-start text-left",
                      "transition-colors",
                      isSelected
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50",
                    )}
                  >
                    <Icon
                      size={18}
                      className={cn(
                        "shrink-0 mt-0.5",
                        isSelected ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          isSelected ? "text-primary" : "text-foreground",
                        )}
                      >
                        {label}
                      </p>
                      <p className="text-xs text-muted-foreground leading-snug mt-0.5">
                        {description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        />

        {/* Target value + unit if quantitative/duration */}
        {needsTarget && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="habit-target"
                className="flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                Target {trackingType === "duration" ? "(minutes)" : "value"}{" "}
                <span className="text-destructive">*</span>
                <span
                  title={
                    trackingType === "duration"
                      ? "How many minutes you want to track per day (e.g., 30 for 30 minutes of exercise)"
                      : "How many times or how much you want to do each day (e.g., 10 for 10 reps)"
                  }
                  className="inline-flex items-center justify-center w-[14px] h-[14px] rounded-full border border-muted-foreground/50 text-muted-foreground cursor-help text-[10px] font-normal leading-none shrink-0"
                  aria-label="Info: target value"
                >
                  ?
                </span>
              </label>
              <input
                id="habit-target"
                type="number"
                min="1"
                {...register("target_value", { valueAsNumber: true })}
                className={cn(
                  "w-full h-10 rounded-lg border bg-background px-3 text-sm",
                  "outline-none",
                  "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
                  errors.target_value ? "border-destructive" : "border-border",
                )}
              />
              {errors.target_value && (
                <p className="text-xs text-destructive">{errors.target_value.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="habit-unit"
                className="flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                Unit <span className="text-destructive">*</span>
                <span
                  title='The label for what you are counting (e.g., "reps", "pages", "km", "glasses"). Shown next to your progress.'
                  className="inline-flex items-center justify-center w-[14px] h-[14px] rounded-full border border-muted-foreground/50 text-muted-foreground cursor-help text-[10px] font-normal leading-none shrink-0"
                  aria-label="Info: unit"
                >
                  ?
                </span>
              </label>
              <input
                id="habit-unit"
                type="text"
                maxLength={20}
                placeholder={trackingType === "duration" ? "min" : "reps"}
                {...register("unit")}
                className={cn(
                  "w-full h-10 rounded-lg border bg-background px-3 text-sm",
                  "placeholder:text-muted-foreground outline-none",
                  "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
                  errors.unit ? "border-destructive" : "border-border",
                )}
              />
              {errors.unit && (
                <p className="text-xs text-destructive">{errors.unit.message}</p>
              )}
            </div>
          </div>
        )}
      </section>

      {/* ─── Schedule ───────────────────────────────────────────────── */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold text-foreground">Schedule</h2>

        {/* Frequency pills */}
        <Controller
          control={control}
          name="frequency_type"
          render={({ field }) => (
            <div className="flex gap-2 flex-wrap">
              {(
                [
                  { value: "daily", label: "Every day" },
                  { value: "specific_days", label: "Specific days" },
                  { value: "times_per_week", label: "X times/week" },
                ] as const
              ).map(({ value, label }) => {
                const isSelected = field.value === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      field.onChange(value);
                      // Reset sub-fields
                      if (value === "daily") {
                        setValue("specific_days", []);
                        setValue("times_per_week", undefined);
                      } else if (value === "specific_days") {
                        setValue("times_per_week", undefined);
                      } else if (value === "times_per_week") {
                        setValue("specific_days", []);
                        setValue("times_per_week", 3);
                      }
                    }}
                    className={cn(
                      "inline-flex items-center px-4 h-9 rounded-full text-sm font-medium border transition-colors",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:border-primary/50",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        />

        {/* Specific days chips */}
        {frequencyType === "specific_days" && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">Select days</p>
            <div className="flex gap-2">
              {DAY_LABELS.map(({ label, value }) => {
                const isSelected = (specificDays ?? []).includes(value);
                return (
                  <button
                    key={`${label}-${value}`}
                    type="button"
                    onClick={() => toggleDay(value)}
                    className={cn(
                      "w-9 h-9 rounded-full text-sm font-medium border transition-colors",
                      isSelected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:border-primary/50",
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {errors.specific_days && (
              <p className="text-xs text-destructive">{errors.specific_days.message}</p>
            )}
          </div>
        )}

        {/* Times per week stepper */}
        {frequencyType === "times_per_week" && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">Times per week</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={decrementTimes}
                disabled={(timesPerWeek ?? 1) <= 1}
                className={cn(
                  "w-9 h-9 rounded-full border border-border flex items-center justify-center",
                  "text-foreground hover:bg-muted transition-colors",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                )}
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-lg font-semibold tabular">
                {timesPerWeek ?? 1}
              </span>
              <button
                type="button"
                onClick={incrementTimes}
                disabled={(timesPerWeek ?? 1) >= 7}
                className={cn(
                  "w-9 h-9 rounded-full border border-border flex items-center justify-center",
                  "text-foreground hover:bg-muted transition-colors",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                )}
              >
                <Plus size={16} />
              </button>
            </div>
            {errors.times_per_week && (
              <p className="text-xs text-destructive">{errors.times_per_week.message}</p>
            )}
          </div>
        )}

        {/* Start date */}
        <div className="space-y-1.5">
          <label htmlFor="habit-start" className="block text-sm font-medium text-foreground">
            Start date <span className="text-destructive">*</span>
          </label>
          <input
            id="habit-start"
            type="date"
            {...register("start_date")}
            className={cn(
              "w-full h-10 rounded-lg border bg-background px-3 text-sm",
              "outline-none",
              "focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors",
              errors.start_date ? "border-destructive" : "border-border",
            )}
          />
          {errors.start_date && (
            <p className="text-xs text-destructive">{errors.start_date.message}</p>
          )}
        </div>
      </section>

      {/* ─── Appearance (collapsible) ────────────────────────────────── */}
      <section className="space-y-4">
        <button
          type="button"
          onClick={() => setAppearanceOpen((v) => !v)}
          className="flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          {appearanceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          {appearanceOpen ? "Hide appearance" : "Customize appearance"}
        </button>

        {appearanceOpen && (
          <div className="space-y-5">
            {/* Color swatches */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Color</p>
              <Controller
                control={control}
                name="color"
                render={({ field }) => (
                  <div className="flex gap-2 flex-wrap">
                    {uniqueColors.map((color) => {
                      const isSelected = field.value === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => field.onChange(color)}
                          style={{ backgroundColor: color } as React.CSSProperties}
                          className={cn(
                            "w-8 h-8 rounded-full transition-all",
                            isSelected
                              ? "ring-2 ring-offset-2 ring-primary scale-110"
                              : "hover:scale-105",
                          )}
                          aria-label={`Color ${color}`}
                          aria-pressed={isSelected}
                        />
                      );
                    })}
                  </div>
                )}
              />
              {errors.color && (
                <p className="text-xs text-destructive">{errors.color.message}</p>
              )}
            </div>

            {/* Icon picker */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Icon</p>
              <Controller
                control={control}
                name="icon"
                render={({ field }) => (
                  <div className="flex gap-2 flex-wrap">
                    {ICON_OPTIONS.map((icon) => {
                      const isSelected = field.value === icon;
                      return (
                        <button
                          key={icon}
                          type="button"
                          onClick={() => field.onChange(icon)}
                          className={cn(
                            "w-10 h-10 rounded-xl text-xl flex items-center justify-center",
                            "border-2 transition-colors",
                            isSelected
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/50",
                          )}
                          aria-label={`Icon ${icon}`}
                          aria-pressed={isSelected}
                        >
                          {icon}
                        </button>
                      );
                    })}
                  </div>
                )}
              />
            </div>

            {/* Preview */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-muted">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                style={{ backgroundColor: `${selectedColor}20` } as React.CSSProperties}
              >
                {selectedIcon}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Preview</p>
                <p className="text-xs text-muted-foreground capitalize">{selectedCategory}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ─── Error + Submit ──────────────────────────────────────────── */}
      {submitError && (
        <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
          {submitError}
        </p>
      )}

      <div className="fixed bottom-0 inset-x-0 p-4 bg-background/90 backdrop-blur border-t border-border md:static md:bg-transparent md:backdrop-blur-none md:border-0 md:p-0">
        <button
          type="submit"
          disabled={isSubmitting}
          className={cn(
            "w-full h-11 rounded-xl bg-primary text-primary-foreground",
            "text-sm font-semibold transition-colors",
            "hover:bg-primary/80 disabled:opacity-60 disabled:cursor-not-allowed",
          )}
        >
          {isSubmitting
            ? mode === "create"
              ? "Creating…"
              : "Saving…"
            : mode === "create"
              ? "Create habit"
              : "Save changes"}
        </button>
      </div>
    </form>
  );
}
