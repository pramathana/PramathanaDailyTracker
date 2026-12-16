-- Daily Tracker schema. Every table is owned by a user and protected by RLS.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  tz text not null default 'Asia/Jakarta',
  theme text not null default 'auto' check (theme in ('light','dark','auto')),
  perf_mode text not null default 'auto' check (perf_mode in ('auto','lite','full')),
  created_at timestamptz not null default now()
);

create table public.life_areas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#7fd4e6',
  position int not null default 0
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  slot text not null default 'morning' check (slot in ('morning','afternoon','evening')),
  date date not null,
  done boolean not null default false,
  weight int not null default 1 check (weight >= 0),
  area_id uuid references public.life_areas(id) on delete set null,
  created_at timestamptz not null default now()
);
create index tasks_user_date on public.tasks(user_id, date);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null default 'check' check (kind in ('check','counter','without')),
  target int not null default 1 check (target >= 1),
  cadence text not null default 'daily' check (cadence in ('daily','weekly')),
  per_week int not null default 3 check (per_week between 1 and 7),
  area_id uuid references public.life_areas(id) on delete set null,
  start_date date not null default current_date,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  date date not null,
  value int not null default 1 check (value >= 0),
  unique (habit_id, date)
);
create index habit_logs_user_date on public.habit_logs(user_id, date);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  area_id uuid references public.life_areas(id) on delete set null,
  year int not null,
  target numeric not null default 100 check (target > 0),
  progress numeric not null default 0 check (progress >= 0),
  rank int not null default 0
);

create table public.daily_scores (
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  score int not null check (score between 0 and 100),
  primary key (user_id, date)
);

-- RLS: owner-only for everything.
do $$
declare t text;
begin
  foreach t in array array['life_areas','tasks','habits','habit_logs','goals','daily_scores'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "%1$s_owner_all" on public.%1$I for all to authenticated
                    using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

alter table public.profiles enable row level security;
create policy "profiles_owner_all" on public.profiles for all to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Guard: a log must point to a habit owned by the same user.
create or replace function public.check_habit_log_owner() returns trigger
language plpgsql as $$
begin
  if not exists (select 1 from public.habits h where h.id = new.habit_id and h.user_id = new.user_id) then
    raise exception 'habit does not belong to user';
  end if;
  return new;
end $$;
create trigger habit_logs_owner before insert or update on public.habit_logs
  for each row execute function public.check_habit_log_owner();

-- New user → profile + 6 default life areas.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, display_name)
    values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1), ''));
  insert into public.life_areas(user_id, name, color, position) values
    (new.id,'Health','#5ad1a0',0),(new.id,'Mind','#8f7cf0',1),(new.id,'Money','#f0c36a',2),
    (new.id,'Work','#6aa9f0',3),(new.id,'Love','#f08fa8',4),(new.id,'Family','#f0a56a',5);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
