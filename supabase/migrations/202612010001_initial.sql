create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text not null check (char_length(display_name) between 1 and 32),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "Students can read their own profile"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "Students can update their own display name"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

create table if not exists public.student_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{"version":1,"completedLessons":[],"attempts":[],"notes":{},"highlights":{},"studyDays":[],"achievementUnlocks":{}}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_progress enable row level security;
revoke all on public.student_progress from anon, authenticated;
grant select, insert, update on public.student_progress to authenticated;

create policy "Students can read their own progress"
  on public.student_progress for select to authenticated
  using (auth.uid() = user_id);

create policy "Students can create their own progress"
  on public.student_progress for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Students can update their own progress"
  on public.student_progress for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

