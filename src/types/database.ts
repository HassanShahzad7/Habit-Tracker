/**
 * Database type definitions — mirrors the Supabase PostgreSQL schema.
 * Run `supabase gen types typescript --local > src/types/database.ts`
 * to regenerate from the actual DB (overwrites this file).
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          timezone: string;
          theme: "light" | "dark" | "system";
          week_start_day: 0 | 1; // 0=Sunday, 1=Monday
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["profiles"]["Row"],
          "created_at" | "updated_at"
        > & { created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [];
      };

      goals: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string | null;
          category: string;
          target_date: string | null;
          status: "active" | "completed" | "archived";
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["goals"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["goals"]["Insert"]>;
        Relationships: [];
      };

      habits: {
        Row: {
          id: string;
          user_id: string;
          goal_id: string | null;
          name: string;
          description: string | null;
          category: string;
          icon: string;
          color: string;
          tracking_type: "boolean" | "quantitative" | "duration" | "avoidance";
          target_value: number | null;
          unit: string | null;
          start_date: string; // ISO date
          end_date: string | null;
          archived_at: string | null;
          sort_order: number;
          reminder_time: string | null; // HH:MM:SS
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["habits"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["habits"]["Insert"]>;
        Relationships: [];
      };

      habit_schedule_versions: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          frequency_type: "daily" | "specific_days" | "times_per_week";
          specific_days: number[]; // 0=Sun … 6=Sat
          times_per_week: number | null;
          effective_from: string; // ISO date
          effective_until: string | null; // null = current active version
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["habit_schedule_versions"]["Row"],
          "id" | "created_at"
        > & { id?: string; created_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["habit_schedule_versions"]["Insert"]
        >;
        Relationships: [];
      };

      habit_logs: {
        Row: {
          id: string;
          habit_id: string;
          user_id: string;
          logged_date: string; // ISO date in user's local timezone
          value: number | null;
          completed: boolean;
          notes: string | null;
          target_snapshot: number | null;
          unit_snapshot: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["habit_logs"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<Database["public"]["Tables"]["habit_logs"]["Insert"]>;
        Relationships: [];
      };

      ai_usage_limits: {
        Row: {
          user_id: string;
          generation_count_today: number;
          last_reset_date: string;
          total_generations: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["ai_usage_limits"]["Row"],
          "created_at" | "updated_at"
        > & { created_at?: string; updated_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["ai_usage_limits"]["Insert"]
        >;
        Relationships: [];
      };

      user_feedback: {
        Row: {
          id: string;
          user_id: string | null;
          type: "bug" | "feature" | "general";
          content: string;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["user_feedback"]["Row"],
          "id" | "created_at"
        > & { id?: string; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["user_feedback"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      tracking_type: "boolean" | "quantitative" | "duration" | "avoidance";
      frequency_type: "daily" | "specific_days" | "times_per_week";
      goal_status: "active" | "completed" | "archived";
      theme: "light" | "dark" | "system";
    };
  };
};

/** Convenience row type aliases */
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Goal = Database["public"]["Tables"]["goals"]["Row"];
export type Habit = Database["public"]["Tables"]["habits"]["Row"];
export type HabitScheduleVersion =
  Database["public"]["Tables"]["habit_schedule_versions"]["Row"];
export type HabitLog = Database["public"]["Tables"]["habit_logs"]["Row"];
export type AiUsageLimit =
  Database["public"]["Tables"]["ai_usage_limits"]["Row"];
export type UserFeedback =
  Database["public"]["Tables"]["user_feedback"]["Row"];

/** Insert / Update shorthand */
export type ProfileInsert =
  Database["public"]["Tables"]["profiles"]["Insert"];
export type HabitInsert = Database["public"]["Tables"]["habits"]["Insert"];
export type HabitUpdate = Database["public"]["Tables"]["habits"]["Update"];
export type HabitLogInsert =
  Database["public"]["Tables"]["habit_logs"]["Insert"];
export type HabitLogUpdate =
  Database["public"]["Tables"]["habit_logs"]["Update"];
export type GoalInsert = Database["public"]["Tables"]["goals"]["Insert"];
export type GoalUpdate = Database["public"]["Tables"]["goals"]["Update"];
export type HabitScheduleVersionInsert =
  Database["public"]["Tables"]["habit_schedule_versions"]["Insert"];
