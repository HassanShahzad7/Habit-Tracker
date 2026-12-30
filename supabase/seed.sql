-- Seed data for local development.
-- Requires a test user to exist in auth.users first.
-- Usage: insert a user via Supabase Studio, then run this seed.

-- This seed uses a placeholder UUID. Replace with the actual test user's UUID
-- when running against a local Supabase instance.
-- Set the env var: SEED_USER_ID=<your-test-user-uuid>

-- Using a DO block so we can reference the user ID variable
-- (In production, run via `supabase db seed` after setting the user)
do $$
declare
  v_user_id uuid;
  v_goal_fitness uuid;
  v_goal_learning uuid;
  v_habit_run uuid;
  v_habit_read uuid;
  v_habit_water uuid;
  v_habit_code uuid;
  v_habit_gym uuid;
begin
  -- Get the first user from profiles (created by trigger after test signup)
  select id into v_user_id from public.profiles limit 1;

  if v_user_id is null then
    raise notice 'No profiles found. Sign up a test user first, then re-run this seed.';
    return;
  end if;

  raise notice 'Seeding for user: %', v_user_id;

  -- Update profile
  update public.profiles
  set
    display_name = 'Hassan',
    timezone = 'Europe/London',
    onboarding_completed = true
  where id = v_user_id;

  -- Goals
  insert into public.goals (id, user_id, title, description, category, status)
  values
    (gen_random_uuid(), v_user_id, 'Get fit and healthy', 'Build a consistent exercise and nutrition routine', 'health', 'active'),
    (gen_random_uuid(), v_user_id, 'Become a better software engineer', 'Deepen system design and coding skills', 'career', 'active')
  returning id into v_goal_fitness;

  select id into v_goal_fitness from public.goals
  where user_id = v_user_id and title = 'Get fit and healthy';
  select id into v_goal_learning from public.goals
  where user_id = v_user_id and title = 'Become a better software engineer';

  -- Habits
  insert into public.habits (id, user_id, goal_id, name, description, category, icon, color, tracking_type, target_value, unit, start_date, sort_order)
  values
    (gen_random_uuid(), v_user_id, v_goal_fitness, 'Morning run', 'Get the heart rate up first thing', 'health', 'footprints', '#C76D6D', 'duration', 15, 'min', current_date - 14, 0),
    (gen_random_uuid(), v_user_id, v_goal_learning, 'Read a book', 'Non-fiction or technical reading', 'education', 'book-open', '#738DC5', 'quantitative', 10, 'pages', current_date - 14, 1),
    (gen_random_uuid(), v_user_id, v_goal_fitness, 'Drink water', 'Stay hydrated throughout the day', 'health', 'droplets', '#438A64', 'quantitative', 8, 'glasses', current_date - 14, 2),
    (gen_random_uuid(), v_user_id, v_goal_learning, 'Study system design', 'Read or practice system design concepts', 'career', 'code-2', '#245C46', 'duration', 30, 'min', current_date - 14, 3),
    (gen_random_uuid(), v_user_id, v_goal_fitness, 'Go to the gym', 'Weight training session', 'health', 'dumbbell', '#D49B48', 'boolean', null, null, current_date - 14, 4)
  ;

  select id into v_habit_run from public.habits where user_id = v_user_id and name = 'Morning run';
  select id into v_habit_read from public.habits where user_id = v_user_id and name = 'Read a book';
  select id into v_habit_water from public.habits where user_id = v_user_id and name = 'Drink water';
  select id into v_habit_code from public.habits where user_id = v_user_id and name = 'Study system design';
  select id into v_habit_gym from public.habits where user_id = v_user_id and name = 'Go to the gym';

  -- Schedule versions (all habits start as daily except gym = 3x/week)
  insert into public.habit_schedule_versions (habit_id, user_id, frequency_type, specific_days, times_per_week, effective_from)
  values
    (v_habit_run,   v_user_id, 'daily',          '{}',          null, current_date - 14),
    (v_habit_read,  v_user_id, 'daily',          '{}',          null, current_date - 14),
    (v_habit_water, v_user_id, 'daily',          '{}',          null, current_date - 14),
    (v_habit_code,  v_user_id, 'specific_days',  '{1,2,3,4,5}', null, current_date - 14),
    (v_habit_gym,   v_user_id, 'times_per_week', '{}',          3,    current_date - 14);

  -- Some sample logs over the last 2 weeks
  insert into public.habit_logs (habit_id, user_id, logged_date, value, completed, target_snapshot, unit_snapshot)
  select v_habit_run, v_user_id, current_date - n, 15, true, 15, 'min'
  from generate_series(1, 14) n
  where n % 3 != 0; -- miss every 3rd day

  insert into public.habit_logs (habit_id, user_id, logged_date, value, completed, target_snapshot, unit_snapshot)
  select v_habit_read, v_user_id, current_date - n, 10, true, 10, 'pages'
  from generate_series(1, 14) n
  where n % 4 != 0;

  insert into public.habit_logs (habit_id, user_id, logged_date, value, completed, target_snapshot, unit_snapshot)
  select v_habit_water, v_user_id, current_date - n, 6, false, 8, 'glasses'
  from generate_series(1, 14) n;

  insert into public.habit_logs (habit_id, user_id, logged_date, value, completed, target_snapshot, unit_snapshot)
  select v_habit_code, v_user_id, current_date - n, 30, true, 30, 'min'
  from generate_series(1, 14) n
  where extract(dow from (current_date - n)) between 1 and 5;

  insert into public.habit_logs (habit_id, user_id, logged_date, completed, target_snapshot)
  select v_habit_gym, v_user_id, current_date - n, true, null
  from (values (2),(3),(7),(8),(9),(13),(14)) t(n);

  raise notice 'Seed complete.';
end;
$$ language plpgsql;
