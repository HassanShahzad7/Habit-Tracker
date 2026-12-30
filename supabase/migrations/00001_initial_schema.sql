-- Migration: 00001_initial_schema.sql
-- Creates the full initial schema for the Habit Tracker application.

-- ─── Enable extensions ───────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm"; -- for name search later

-- ─── Profiles ───────────────────────────────────────────────────────────────
-- One row per auth.users entry. Created via trigger on first sign-up.
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  display_name    text not null default '',
  timezone        text not null default 'UTC',
  theme           text not null default 'system'
                  check (theme in ('light', 'dark', 'system')),
  week_start_day  smallint not null default 1
                  check (week_start_day in (0, 1)),
  onboarding_completed boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

comment on table public.profiles is
  'User profile data, one row per authenticated user.';

-- ─── Goals ───────────────────────────────────────────────────────────────────
create table if not exists public.goals (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  title       text not null check (length(trim(title)) > 0),
  description text,
  category    text not null default 'custom',
  target_date date,
  status      text not null default 'active'
              check (status in ('active', 'completed', 'archived')),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.goals is 'Long-term personal goals that habits can be associated with.';
create index if not exists goals_user_id_idx on public.goals (user_id);

-- ─── Habits ──────────────────────────────────────────────────────────────────
create table if not exists public.habits (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  goal_id         uuid references public.goals(id) on delete set null,
  name            text not null check (length(trim(name)) > 0),
  description     text,
  category        text not null default 'custom',
  icon            text not null default 'circle',
  color           text not null default '#245C46',
  tracking_type   text not null default 'boolean'
                  check (tracking_type in ('boolean', 'quantitative', 'duration', 'avoidance')),
  target_value    numeric check (target_value > 0),
  unit            text,
  start_date      date not null default current_date,
  end_date        date,
  archived_at     timestamptz,
  sort_order      integer not null default 0,
  reminder_time   time,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- An active end_date must be after start_date
  constraint habits_dates_valid check (end_date is null or end_date >= start_date)
);

comment on table public.habits is 'Habit definitions (not logs). Each row is one habit.';
create index if not exists habits_user_id_idx on public.habits (user_id);
create index if not exists habits_goal_id_idx on public.habits (goal_id);

-- ─── Habit schedule versions ─────────────────────────────────────────────────
-- Preserves historical frequency configuration so that editing a habit's
-- schedule doesn't retroactively change past analytics.
create table if not exists public.habit_schedule_versions (
  id               uuid primary key default gen_random_uuid(),
  habit_id         uuid not null references public.habits(id) on delete cascade,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  frequency_type   text not null default 'daily'
                   check (frequency_type in ('daily', 'specific_days', 'times_per_week')),
  specific_days    integer[] not null default '{}',
  times_per_week   smallint check (times_per_week between 1 and 7),
  effective_from   date not null,
  effective_until  date, -- null = currently active version
  created_at       timestamptz not null default now(),

  -- Semantic constraint: specific_days must be non-empty for specific_days type
  constraint schedule_specific_days_valid check (
    frequency_type != 'specific_days' or array_length(specific_days, 1) > 0
  ),
  -- times_per_week must be set for that type
  constraint schedule_times_per_week_valid check (
    frequency_type != 'times_per_week' or times_per_week is not null
  )
);

comment on table public.habit_schedule_versions is
  'Historical schedule configurations for habits. Only one version has effective_until IS NULL (the active version).';
create index if not exists habit_schedule_versions_habit_id_idx on public.habit_schedule_versions (habit_id);
create index if not exists habit_schedule_versions_user_id_idx on public.habit_schedule_versions (user_id);

-- ─── Habit logs ──────────────────────────────────────────────────────────────
create table if not exists public.habit_logs (
  id              uuid primary key default gen_random_uuid(),
  habit_id        uuid not null references public.habits(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  logged_date     date not null, -- LOCAL date in user's timezone
  value           numeric,       -- for quantitative / duration habits
  completed       boolean not null default false,
  notes           text,
  -- Snapshot the target+unit at write time for historical accuracy
  target_snapshot numeric,
  unit_snapshot   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- One log per habit per day — prevents duplicate tracking
  unique (habit_id, logged_date)
);

comment on table public.habit_logs is
  'Daily tracking records. One row per habit per logged_date (enforced by unique constraint).';
create index if not exists habit_logs_user_id_idx on public.habit_logs (user_id);
create index if not exists habit_logs_habit_id_idx on public.habit_logs (habit_id);
create index if not exists habit_logs_logged_date_idx on public.habit_logs (logged_date);

-- ─── AI usage limits ─────────────────────────────────────────────────────────
create table if not exists public.ai_usage_limits (
  user_id                 uuid primary key references public.profiles(id) on delete cascade,
  generation_count_today  integer not null default 0 check (generation_count_today >= 0),
  last_reset_date         date not null default current_date,
  total_generations       integer not null default 0 check (total_generations >= 0),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

comment on table public.ai_usage_limits is 'Per-user rate limiting for AI habit generation calls.';

-- ─── User feedback ───────────────────────────────────────────────────────────
create table if not exists public.user_feedback (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete set null,
  type       text not null check (type in ('bug', 'feature', 'general')),
  content    text not null check (length(trim(content)) > 0),
  created_at timestamptz not null default now()
);

comment on table public.user_feedback is 'Bug reports and feature suggestions submitted by users.';

-- ─── updated_at trigger ──────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace trigger set_habits_updated_at
  before update on public.habits
  for each row execute function public.set_updated_at();

create or replace trigger set_habit_logs_updated_at
  before update on public.habit_logs
  for each row execute function public.set_updated_at();

create or replace trigger set_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

create or replace trigger set_ai_usage_limits_updated_at
  before update on public.ai_usage_limits
  for each row execute function public.set_updated_at();

-- ─── Auto-create profile on sign-up ──────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
