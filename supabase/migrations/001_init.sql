-- Initial schema for Fitness Center app
-- Run this in Supabase SQL editor as a migration

begin;

-- Ensure UUID generation is available
create extension if not exists "uuid-ossp";

-- 1. Profiles table (extension of auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('admin', 'trainer', 'client')),
  full_name text not null,
  phone text,
  avatar_url text,
  created_at timestamptz default now()
);

comment on table public.profiles is 'Application profiles extending auth.users';

-- 2. Trigger for automatic profile creation on auth.users insert
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(
      (new.raw_user_meta_data ->> 'full_name'),
      new.email,
      'Користувач'
    ),
    coalesce(
      (new.raw_user_meta_data ->> 'role'),
      'client'
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

-- 3. Trainers table (extension of profiles for trainers)
create table if not exists public.trainers (
  id uuid primary key references public.profiles (id) on delete cascade,
  specialization text not null,
  bio text,
  experience_years integer default 0 check (experience_years >= 0),
  rating numeric(3,2) default 0.0 check (rating >= 0 and rating <= 5)
);

-- 4. Plans table (tariff plans)
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_days integer not null check (duration_days > 0),
  price numeric(10,2) not null check (price >= 0),
  visits_limit integer,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

-- 5. Memberships table (client subscriptions)
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.plans (id),
  start_date date not null,
  end_date date not null,
  status text not null default 'active' check (status in ('active', 'expired', 'frozen')),
  visits_used integer not null default 0 check (visits_used >= 0),
  created_at timestamptz default now()
);

-- 6. Schedule table (classes schedule)
create table if not exists public.schedule (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid not null references public.trainers (id) on delete cascade,
  title text not null,
  description text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  type text not null check (type in ('group', 'personal')),
  room text,
  created_at timestamptz default now(),
  check (ends_at > starts_at)
);

-- 7. Bookings table (client bookings)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  schedule_id uuid not null references public.schedule (id) on delete cascade,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at timestamptz default now()
);

-- 8. Attendance table (attendance tracking)
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  schedule_id uuid not null references public.schedule (id) on delete cascade,
  attended boolean not null default false,
  date date not null default (now()::date),
  created_at timestamptz default now()
);

-- 9. Progress notes table (trainer notes)
create table if not exists public.progress_notes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  trainer_id uuid not null references public.trainers (id) on delete cascade,
  note text not null,
  created_at timestamptz default now()
);

-- Helper functions to determine app roles based on profiles

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

create or replace function public.is_trainer()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'trainer'
  );
$$;

-- =========================
-- Row Level Security (RLS)
-- =========================

-- PROFILES
alter table public.profiles enable row level security;

drop policy if exists "Profiles select" on public.profiles;

create policy "Profiles select"
on public.profiles
for select
using (
  -- user sees own profile
  id = auth.uid()
  -- admin sees all
  or role = 'admin'
);

-- TRAINERS
alter table public.trainers enable row level security;

drop policy if exists "Trainers select" on public.trainers;
drop policy if exists "Trainers admin all" on public.trainers;

create policy "Trainers select"
on public.trainers
for select
using (auth.role() = 'authenticated');

create policy "Trainers admin all"
on public.trainers
for all
using (public.is_admin())
with check (public.is_admin());

-- PLANS
alter table public.plans enable row level security;

drop policy if exists "Plans select" on public.plans;
drop policy if exists "Plans admin all" on public.plans;

create policy "Plans select"
on public.plans
for select
using (auth.role() = 'authenticated');

create policy "Plans admin all"
on public.plans
for all
using (public.is_admin())
with check (public.is_admin());

-- MEMBERSHIPS
alter table public.memberships enable row level security;

drop policy if exists "Memberships select" on public.memberships;
drop policy if exists "Memberships admin all" on public.memberships;

create policy "Memberships select"
on public.memberships
for select
using (
  -- client sees own memberships
  client_id = auth.uid()
  -- trainers see memberships of their clients
  or public.is_trainer() and exists (
    select 1
    from public.trainers t
    join public.schedule s on s.trainer_id = t.id
    join public.bookings b on b.schedule_id = s.id
    where t.id = auth.uid()
      and b.client_id = memberships.client_id
  )
  -- admin sees all
  or public.is_admin()
);

create policy "Memberships admin all"
on public.memberships
for all
using (public.is_admin())
with check (public.is_admin());

-- SCHEDULE
alter table public.schedule enable row level security;

drop policy if exists "Schedule select" on public.schedule;
drop policy if exists "Schedule trainer modify own" on public.schedule;
drop policy if exists "Schedule admin all" on public.schedule;

create policy "Schedule select"
on public.schedule
for select
using (auth.role() = 'authenticated');

create policy "Schedule trainer modify own"
on public.schedule
for all
using (
  public.is_trainer()
  and trainer_id = auth.uid()
)
with check (
  public.is_trainer()
  and trainer_id = auth.uid()
);

create policy "Schedule admin all"
on public.schedule
for all
using (public.is_admin())
with check (public.is_admin());

-- BOOKINGS
alter table public.bookings enable row level security;

drop policy if exists "Bookings select" on public.bookings;
drop policy if exists "Bookings admin all" on public.bookings;

create policy "Bookings select"
on public.bookings
for select
using (
  -- client sees own bookings
  client_id = auth.uid()
  -- trainer sees bookings on their classes
  or public.is_trainer() and exists (
    select 1
    from public.schedule s
    where s.id = bookings.schedule_id
      and s.trainer_id = auth.uid()
  )
  -- admin sees all
  or public.is_admin()
);

create policy "Bookings admin all"
on public.bookings
for all
using (public.is_admin())
with check (public.is_admin());

-- ATTENDANCE
alter table public.attendance enable row level security;

drop policy if exists "Attendance select" on public.attendance;
drop policy if exists "Attendance trainer modify own" on public.attendance;

create policy "Attendance select"
on public.attendance
for select
using (
  -- client can see own attendance
  client_id = auth.uid()
  -- trainers see attendance on their classes
  or public.is_trainer() and exists (
    select 1
    from public.schedule s
    where s.id = attendance.schedule_id
      and s.trainer_id = auth.uid()
  )
  -- admin sees all
  or public.is_admin()
);

create policy "Attendance trainer modify own"
on public.attendance
for all
using (
  (public.is_trainer() and exists (
    select 1
    from public.schedule s
    where s.id = attendance.schedule_id
      and s.trainer_id = auth.uid()
  ))
  or public.is_admin()
)
with check (
  (public.is_trainer() and exists (
    select 1
    from public.schedule s
    where s.id = attendance.schedule_id
      and s.trainer_id = auth.uid()
  ))
  or public.is_admin()
);

-- PROGRESS NOTES
alter table public.progress_notes enable row level security;

drop policy if exists "Progress notes select" on public.progress_notes;
drop policy if exists "Progress notes trainer modify own" on public.progress_notes;

create policy "Progress notes select"
on public.progress_notes
for select
using (
  -- client sees their own notes
  client_id = auth.uid()
  -- trainer sees their notes
  or public.is_trainer() and trainer_id = auth.uid()
  -- admin sees all
  or public.is_admin()
);

create policy "Progress notes trainer modify own"
on public.progress_notes
for all
using (
  (public.is_trainer() and trainer_id = auth.uid())
  or public.is_admin()
)
with check (
  (public.is_trainer() and trainer_id = auth.uid())
  or public.is_admin()
);

commit;

