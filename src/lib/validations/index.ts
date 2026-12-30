import { z } from "zod";
import { TRACKING_TYPES, FREQUENCY_TYPES, CATEGORIES } from "@/types";

// ─── Shared field validators ─────────────────────────────────────────────────

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be a valid date (YYYY-MM-DD)");
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color");
const timeString = z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:MM format").optional();

// ─── Habit form ───────────────────────────────────────────────────────────────

export const habitFormSchema = z
  .object({
    name: z.string().min(1, "Name is required").max(100, "Name is too long"),
    description: z.string().max(500, "Description is too long").optional(),
    category: z.string().min(1, "Category is required"),
    icon: z.string().min(1, "Icon is required"),
    color: hexColor,
    tracking_type: z.enum(TRACKING_TYPES),
    target_value: z.number().positive("Target must be greater than 0").optional(),
    unit: z.string().max(20).optional(),
    start_date: isoDate,
    end_date: isoDate.optional(),
    goal_id: z.string().uuid().optional(),
    reminder_time: timeString,
    frequency_type: z.enum(FREQUENCY_TYPES),
    specific_days: z.array(z.number().min(0).max(6)),
    times_per_week: z.number().min(1).max(7).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tracking_type !== "boolean" && data.tracking_type !== "avoidance") {
      if (!data.target_value) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Target value is required for this tracking type",
          path: ["target_value"],
        });
      }
      if (!data.unit) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Unit is required for this tracking type",
          path: ["unit"],
        });
      }
    }
    if (data.frequency_type === "specific_days" && data.specific_days.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least one day",
        path: ["specific_days"],
      });
    }
    if (data.frequency_type === "times_per_week" && !data.times_per_week) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Number of times per week is required",
        path: ["times_per_week"],
      });
    }
    if (data.end_date && data.end_date < data.start_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date must be after start date",
        path: ["end_date"],
      });
    }
  });

export type HabitFormSchema = z.infer<typeof habitFormSchema>;

// ─── Goal form ────────────────────────────────────────────────────────────────

export const goalFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(150, "Title is too long"),
  description: z.string().max(1000, "Description is too long").optional(),
  category: z.string().min(1, "Category is required"),
  target_date: isoDate.optional(),
});

export type GoalFormSchema = z.infer<typeof goalFormSchema>;

// ─── Habit log update ─────────────────────────────────────────────────────────

export const habitLogSchema = z.object({
  habit_id: z.string().uuid(),
  logged_date: isoDate,
  value: z.number().nonnegative().optional(),
  completed: z.boolean(),
  notes: z.string().max(500).optional(),
  target_snapshot: z.number().optional(),
  unit_snapshot: z.string().max(20).optional(),
});

export type HabitLogSchema = z.infer<typeof habitLogSchema>;

// ─── Profile update ───────────────────────────────────────────────────────────

export const profileUpdateSchema = z.object({
  display_name: z.string().min(1, "Name is required").max(100),
  timezone: z.string().min(1, "Timezone is required"),
  week_start_day: z.union([z.literal(0), z.literal(1)]),
  theme: z.enum(["light", "dark", "system"]),
});

export type ProfileUpdateSchema = z.infer<typeof profileUpdateSchema>;

// ─── Feedback form ────────────────────────────────────────────────────────────

export const feedbackSchema = z.object({
  type: z.enum(["bug", "feature", "general"]),
  content: z.string().min(10, "Please provide more detail").max(2000),
});

export type FeedbackSchema = z.infer<typeof feedbackSchema>;

// ─── AI habits generation request ────────────────────────────────────────────

export const aiHabitsRequestSchema = z.object({
  goals: z.string().min(10, "Please describe your goals").max(1000),
  categories: z.array(z.string()).min(1, "Select at least one category"),
  time_available: z.string().optional(), // e.g. "30 minutes per day"
});

export type AiHabitsRequestSchema = z.infer<typeof aiHabitsRequestSchema>;
