/**
 * Application-layer types — richer than raw DB rows, used in UI and domain logic.
 */
export type {
  Profile,
  Goal,
  Habit,
  HabitScheduleVersion,
  HabitLog,
  AiUsageLimit,
  UserFeedback,
  HabitInsert,
  HabitUpdate,
  HabitLogInsert,
  HabitLogUpdate,
  GoalInsert,
  GoalUpdate,
  HabitScheduleVersionInsert,
} from "./database";

// ─── Enum values as const ────────────────────────────────────────────────────

export const TRACKING_TYPES = [
  "boolean",
  "quantitative",
  "duration",
  "avoidance",
] as const;
export type TrackingType = (typeof TRACKING_TYPES)[number];

export const FREQUENCY_TYPES = [
  "daily",
  "specific_days",
  "times_per_week",
] as const;
export type FrequencyType = (typeof FREQUENCY_TYPES)[number];

export const GOAL_STATUSES = ["active", "completed", "archived"] as const;
export type GoalStatus = (typeof GOAL_STATUSES)[number];

export const CATEGORIES = [
  "health",
  "career",
  "education",
  "spirituality",
  "productivity",
  "development",
  "relationships",
  "finance",
  "custom",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const THEMES = ["light", "dark", "system"] as const;
export type Theme = (typeof THEMES)[number];

// ─── Domain types ─────────────────────────────────────────────────────────────

/**
 * A habit enriched with its current active schedule version.
 * This is the primary object used throughout the app.
 */
export type HabitWithSchedule = {
  id: string;
  user_id: string;
  goal_id: string | null;
  name: string;
  description: string | null;
  category: string;
  icon: string;
  color: string;
  tracking_type: TrackingType;
  target_value: number | null;
  unit: string | null;
  start_date: string;
  end_date: string | null;
  archived_at: string | null;
  sort_order: number;
  reminder_time: string | null;
  created_at: string;
  updated_at: string;
  // The active schedule version
  schedule: {
    id: string;
    frequency_type: FrequencyType;
    specific_days: number[];
    times_per_week: number | null;
    effective_from: string;
  };
};

/**
 * A habit log enriched with the habit's current status.
 */
export type HabitWithLog = HabitWithSchedule & {
  log: {
    id: string;
    logged_date: string;
    value: number | null;
    completed: boolean;
    notes: string | null;
    target_snapshot: number | null;
    unit_snapshot: string | null;
  } | null;
  /** Whether this habit is scheduled for the queried date */
  is_scheduled: boolean;
};

/** Completion progress for a boolean or avoidance habit */
export type BooleanProgress = {
  type: "boolean" | "avoidance";
  completed: boolean;
};

/** Completion progress for a quantitative or duration habit */
export type QuantitativeProgress = {
  type: "quantitative" | "duration";
  value: number;
  target: number;
  unit: string;
  percentage: number; // 0–100, capped at 100
};

export type HabitProgress = BooleanProgress | QuantitativeProgress;

/** Streak information for a habit */
export type StreakInfo = {
  current: number;
  longest: number;
  lastCompletedDate: string | null;
};

/** Completion rate for a time period */
export type CompletionRate = {
  completed: number;
  scheduled: number;
  rate: number; // 0–1
};

/** A day entry in the weekly calendar strip */
export type CalendarDay = {
  date: string; // ISO date
  dayOfMonth: number;
  dayLabel: string; // e.g. "M", "T", "W"
  isToday: boolean;
  isSelected: boolean;
  hasActivity: boolean; // any log on this date
};

/** Form shape for creating/editing a habit */
export type HabitFormValues = {
  name: string;
  description?: string;
  category: string;
  icon: string;
  color: string;
  tracking_type: TrackingType;
  target_value?: number;
  unit?: string;
  start_date: string;
  end_date?: string;
  goal_id?: string;
  reminder_time?: string;
  frequency_type: FrequencyType;
  specific_days: number[];
  times_per_week?: number;
};

/** Form shape for creating/editing a goal */
export type GoalFormValues = {
  title: string;
  description?: string;
  category: string;
  target_date?: string;
};

/** Server action response envelope */
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };
