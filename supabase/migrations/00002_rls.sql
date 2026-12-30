-- Migration: 00002_rls.sql
-- Row-Level Security policies for all user-owned tables.
-- Users can only read and modify their own data.

-- ─── Enable RLS on all user-owned tables ────────────────────────────────────
alter table public.profiles               enable row level security;
alter table public.goals                  enable row level security;
alter table public.habits                 enable row level security;
alter table public.habit_schedule_versions enable row level security;
alter table public.habit_logs             enable row level security;
alter table public.ai_usage_limits        enable row level security;
alter table public.user_feedback          enable row level security;

-- ─── Helper: authenticated user ID ──────────────────────────────────────────
-- (auth.uid() is the standard Supabase helper — no need to define our own)

-- ─── Drop existing policies (idempotent re-run safety) ───────────────────────
drop policy if exists "profiles: users can read their own profile"      on public.profiles;
drop policy if exists "profiles: users can update their own profile"     on public.profiles;
drop policy if exists "goals: users can read their own goals"            on public.goals;
drop policy if exists "goals: users can insert their own goals"          on public.goals;
drop policy if exists "goals: users can update their own goals"          on public.goals;
drop policy if exists "goals: users can delete their own goals"          on public.goals;
drop policy if exists "habits: users can read their own habits"          on public.habits;
drop policy if exists "habits: users can insert their own habits"        on public.habits;
drop policy if exists "habits: users can update their own habits"        on public.habits;
drop policy if exists "habits: users can delete their own habits"        on public.habits;
drop policy if exists "schedule_versions: users can read their own versions"   on public.habit_schedule_versions;
drop policy if exists "schedule_versions: users can insert their own versions" on public.habit_schedule_versions;
drop policy if exists "schedule_versions: users can update their own versions" on public.habit_schedule_versions;
drop policy if exists "schedule_versions: users can delete their own versions" on public.habit_schedule_versions;
drop policy if exists "habit_logs: users can read their own logs"        on public.habit_logs;
drop policy if exists "habit_logs: users can insert their own logs"      on public.habit_logs;
drop policy if exists "habit_logs: users can update their own logs"      on public.habit_logs;
drop policy if exists "habit_logs: users can delete their own logs"      on public.habit_logs;
drop policy if exists "ai_limits: users can read their own limit"        on public.ai_usage_limits;
drop policy if exists "feedback: authenticated users can insert"         on public.user_feedback;
drop policy if exists "feedback: users can read their own submissions"   on public.user_feedback;

-- ─── profiles ────────────────────────────────────────────────────────────────
create policy "profiles: users can read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Note: insert is handled by the handle_new_user trigger (security definer).
-- Users should not insert their own profile rows.

-- ─── goals ───────────────────────────────────────────────────────────────────
create policy "goals: users can read their own goals"
  on public.goals for select
  using (auth.uid() = user_id);

create policy "goals: users can insert their own goals"
  on public.goals for insert
  with check (auth.uid() = user_id);

create policy "goals: users can update their own goals"
  on public.goals for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "goals: users can delete their own goals"
  on public.goals for delete
  using (auth.uid() = user_id);

-- ─── habits ──────────────────────────────────────────────────────────────────
create policy "habits: users can read their own habits"
  on public.habits for select
  using (auth.uid() = user_id);

create policy "habits: users can insert their own habits"
  on public.habits for insert
  with check (auth.uid() = user_id);

create policy "habits: users can update their own habits"
  on public.habits for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "habits: users can delete their own habits"
  on public.habits for delete
  using (auth.uid() = user_id);

-- ─── habit_schedule_versions ────────────────────────────────────────────────
create policy "schedule_versions: users can read their own versions"
  on public.habit_schedule_versions for select
  using (auth.uid() = user_id);

create policy "schedule_versions: users can insert their own versions"
  on public.habit_schedule_versions for insert
  with check (auth.uid() = user_id);

create policy "schedule_versions: users can update their own versions"
  on public.habit_schedule_versions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "schedule_versions: users can delete their own versions"
  on public.habit_schedule_versions for delete
  using (auth.uid() = user_id);

-- ─── habit_logs ──────────────────────────────────────────────────────────────
create policy "habit_logs: users can read their own logs"
  on public.habit_logs for select
  using (auth.uid() = user_id);

create policy "habit_logs: users can insert their own logs"
  on public.habit_logs for insert
  with check (auth.uid() = user_id);

create policy "habit_logs: users can update their own logs"
  on public.habit_logs for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "habit_logs: users can delete their own logs"
  on public.habit_logs for delete
  using (auth.uid() = user_id);

-- ─── ai_usage_limits ─────────────────────────────────────────────────────────
create policy "ai_limits: users can read their own limit"
  on public.ai_usage_limits for select
  using (auth.uid() = user_id);

-- Updates are done by server-side functions (service role), not directly by users.
-- The anon key cannot update this table.

-- ─── user_feedback ───────────────────────────────────────────────────────────
-- Users can submit feedback (insert) but not read others' feedback.
create policy "feedback: authenticated users can insert"
  on public.user_feedback for insert
  with check (auth.uid() = user_id or user_id is null);

-- Users can read only their own submissions
create policy "feedback: users can read their own submissions"
  on public.user_feedback for select
  using (auth.uid() = user_id);
