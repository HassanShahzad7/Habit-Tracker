/** Shared application constants */

export const APP_NAME = "Fix Your Habits";
export const APP_TAGLINE = "Build better habits. Become a better you.";

/** Per-user limit for AI habit generation requests per day */
export const AI_DAILY_GENERATION_LIMIT = 10;

/** Category display metadata */
export const CATEGORY_META: Record<
  string,
  { label: string; color: string; bgClass: string; textClass: string }
> = {
  health:        { label: "Health & Fitness",     color: "var(--category-health)",        bgClass: "bg-[color:var(--category-health)]/15",        textClass: "text-[color:var(--category-health)]" },
  career:        { label: "Career",               color: "var(--category-career)",        bgClass: "bg-[color:var(--category-career)]/15",        textClass: "text-[color:var(--category-career)]" },
  education:     { label: "Education",            color: "var(--category-education)",     bgClass: "bg-[color:var(--category-education)]/15",     textClass: "text-[color:var(--category-education)]" },
  spirituality:  { label: "Spirituality",         color: "var(--category-spirituality)",  bgClass: "bg-[color:var(--category-spirituality)]/15",  textClass: "text-[color:var(--category-spirituality)]" },
  productivity:  { label: "Productivity",         color: "var(--category-productivity)",  bgClass: "bg-[color:var(--category-productivity)]/15",  textClass: "text-[color:var(--category-productivity)]" },
  development:   { label: "Personal Development", color: "var(--category-development)",   bgClass: "bg-[color:var(--category-development)]/15",   textClass: "text-[color:var(--category-development)]" },
  relationships: { label: "Relationships",        color: "var(--category-relationships)", bgClass: "bg-[color:var(--category-relationships)]/15", textClass: "text-[color:var(--category-relationships)]" },
  finance:       { label: "Finance",              color: "var(--category-finance)",       bgClass: "bg-[color:var(--category-finance)]/15",       textClass: "text-[color:var(--category-finance)]" },
  custom:        { label: "Custom",               color: "var(--category-custom)",        bgClass: "bg-[color:var(--category-custom)]/15",        textClass: "text-[color:var(--category-custom)]" },
};

/** Tracking type display labels */
export const TRACKING_TYPE_LABELS: Record<string, string> = {
  boolean:      "Complete / Not complete",
  quantitative: "Track a quantity",
  duration:     "Track time",
  avoidance:    "Avoid a behavior",
};

/** Frequency type display labels */
export const FREQUENCY_TYPE_LABELS: Record<string, string> = {
  daily:          "Every day",
  specific_days:  "Specific days of the week",
  times_per_week: "X times per week",
};

/** Short day labels for the weekly calendar (Mon-first) */
export const DAY_LABELS_MON_FIRST = ["M", "T", "W", "T", "F", "S", "S"] as const;
export const DAY_LABELS_SUN_FIRST = ["S", "M", "T", "W", "T", "F", "S"] as const;

/** Day names (0=Sunday) */
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
