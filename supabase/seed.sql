-- Seed data for Fitness Center app
-- Run after 001_init.sql in Supabase SQL editor

begin;

-- Create demo users in auth.users
-- Adjust columns if your auth.users schema differs

insert into auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data)
values
  (gen_random_uuid(), 'admin@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Admin User', 'role', 'admin')),
  (gen_random_uuid(), 'trainer1@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Іван Тренер', 'role', 'trainer')),
  (gen_random_uuid(), 'trainer2@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Олена Тренер', 'role', 'trainer')),
  (gen_random_uuid(), 'trainer3@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Петро Тренер', 'role', 'trainer')),
  (gen_random_uuid(), 'client1@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Клієнт Один', 'role', 'client')),
  (gen_random_uuid(), 'client2@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Клієнт Два', 'role', 'client')),
  (gen_random_uuid(), 'client3@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Клієнт Три', 'role', 'client')),
  (gen_random_uuid(), 'client4@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Клієнт Чотири', 'role', 'client')),
  (gen_random_uuid(), 'client5@ofkkt-fitness.test', crypt('password', gen_salt('bf')), now(), jsonb_build_object('full_name', 'Клієнт П’ять', 'role', 'client'));

-- Collect generated ids
with u as (
  select
    email,
    id
  from auth.users
  where email in (
    'admin@ofkkt-fitness.test',
    'trainer1@ofkkt-fitness.test',
    'trainer2@ofkkt-fitness.test',
    'trainer3@ofkkt-fitness.test',
    'client1@ofkkt-fitness.test',
    'client2@ofkkt-fitness.test',
    'client3@ofkkt-fitness.test',
    'client4@ofkkt-fitness.test',
    'client5@ofkkt-fitness.test'
  )
),
ids as (
  select
    (select id from u where email = 'admin@ofkkt-fitness.test') as admin_id,
    (select id from u where email = 'trainer1@ofkkt-fitness.test') as trainer1_id,
    (select id from u where email = 'trainer2@ofkkt-fitness.test') as trainer2_id,
    (select id from u where email = 'trainer3@ofkkt-fitness.test') as trainer3_id,
    (select id from u where email = 'client1@ofkkt-fitness.test') as client1_id,
    (select id from u where email = 'client2@ofkkt-fitness.test') as client2_id,
    (select id from u where email = 'client3@ofkkt-fitness.test') as client3_id,
    (select id from u where email = 'client4@ofkkt-fitness.test') as client4_id,
    (select id from u where email = 'client5@ofkkt-fitness.test') as client5_id
)
-- Insert trainers details
insert into public.trainers (id, specialization, bio, experience_years, rating)
select
  trainer1_id,
  'Силові тренування',
  'Фахівець з силових тренувань та функціонального фітнесу.',
  5,
  4.8
from ids
union all
select
  trainer2_id,
  'Кардіо та схуднення',
  'Допомагає безпечно скидати вагу та покращувати витривалість.',
  4,
  4.6
from ids
union all
select
  trainer3_id,
  'Йога та розтяжка',
  'Працює з мобільністю, балансом та відновленням.',
  6,
  4.9
from ids;

-- Tariff plans
insert into public.plans (name, description, duration_days, price, visits_limit, is_active)
values
  ('Базовий 30', 'Базовий план на 30 днів з обмеженням відвідувань.', 30, 1200, 12, true),
  ('Стандарт 90', 'Стандартний план на 90 днів для регулярних тренувань.', 90, 3200, 36, true),
  ('Преміум 365', 'Річний безлімітний доступ до клубу.', 365, 9800, null, true);

-- Link plan ids
with plans as (
  select name, id from public.plans
),
ids as (
  select
    (select id from auth.users where email = 'client1@ofkkt-fitness.test') as client1_id,
    (select id from auth.users where email = 'client2@ofkkt-fitness.test') as client2_id,
    (select id from auth.users where email = 'client3@ofkkt-fitness.test') as client3_id,
    (select id from auth.users where email = 'client4@ofkkt-fitness.test') as client4_id,
    (select id from auth.users where email = 'client5@ofkkt-fitness.test') as client5_id,
    (select id from plans where name = 'Базовий 30') as basic_id,
    (select id from plans where name = 'Стандарт 90') as standard_id,
    (select id from plans where name = 'Преміум 365') as premium_id
)
insert into public.memberships (client_id, plan_id, start_date, end_date, status, visits_used)
select client1_id, basic_id, current_date - interval '5 days', current_date + interval '25 days', 'active', 3 from ids
union all
select client2_id, standard_id, current_date - interval '40 days', current_date + interval '50 days', 'active', 10 from ids
union all
select client3_id, premium_id, current_date - interval '200 days', current_date + interval '165 days', 'active', 40 from ids
union all
select client4_id, basic_id, current_date - interval '40 days', current_date - interval '10 days', 'expired', 12 from ids
union all
select client5_id, standard_id, current_date - interval '10 days', current_date + interval '80 days', 'frozen', 2 from ids;

-- Schedule for next week (10 classes)
with t as (
  select
    (select id from public.trainers limit 1) as t1,
    (select id from public.trainers offset 1 limit 1) as t2,
    (select id from public.trainers offset 2 limit 1) as t3
),
slots as (
  select
    generate_series(1, 10) as n
)
insert into public.schedule (trainer_id, title, description, starts_at, ends_at, capacity, type, room)
select
  case
    when n <= 4 then t1
    when n <= 7 then t2
    else t3
  end as trainer_id,
  case
    when n <= 4 then 'Групове тренування #' || n
    when n <= 7 then 'Кардіо-сесія #' || (n - 4)
    else 'Йога-сесія #' || (n - 7)
  end as title,
  'Заняття у фітнес-центрі ОФККТ Fitness.',
  (current_date + interval '1 day')::timestamptz
    + ((n - 1) / 2) * interval '1 day'
    + ((n - 1) % 2) * interval '2 hours'
    + interval '9 hours' as starts_at,
  (current_date + interval '1 day')::timestamptz
    + ((n - 1) / 2) * interval '1 day'
    + ((n - 1) % 2) * interval '2 hours'
    + interval '10 hours' as ends_at,
  case
    when n <= 4 then 10
    when n <= 7 then 15
    else 12
  end as capacity,
  case
    when n <= 7 then 'group'
    else 'personal'
  end as type,
  'Зал ' || ((n - 1) % 3 + 1)::text as room
from slots, t;

-- Bookings and attendance
with
clients as (
  select
    (select id from auth.users where email = 'client1@ofkkt-fitness.test') as c1,
    (select id from auth.users where email = 'client2@ofkkt-fitness.test') as c2,
    (select id from auth.users where email = 'client3@ofkkt-fitness.test') as c3,
    (select id from auth.users where email = 'client4@ofkkt-fitness.test') as c4,
    (select id from auth.users where email = 'client5@ofkkt-fitness.test') as c5
),
classes as (
  select id, row_number() over (order by starts_at) as rn
  from public.schedule
)
insert into public.bookings (client_id, schedule_id, status)
select c1, (select id from classes where rn = 1), 'confirmed' from clients
union all
select c2, (select id from classes where rn = 1), 'confirmed' from clients
union all
select c3, (select id from classes where rn = 2), 'confirmed' from clients
union all
select c4, (select id from classes where rn = 3), 'cancelled' from clients
union all
select c5, (select id from classes where rn = 4), 'confirmed' from clients
union all
select c1, (select id from classes where rn = 5), 'confirmed' from clients
union all
select c2, (select id from classes where rn = 6), 'cancelled' from clients
union all
select c3, (select id from classes where rn = 7), 'confirmed' from clients
union all
select c4, (select id from classes where rn = 8), 'confirmed' from clients
union all
select c5, (select id from classes where rn = 9), 'confirmed' from clients;

-- Attendance for some of the bookings
insert into public.attendance (client_id, schedule_id, attended, date)
select client_id, schedule_id, true, (starts_at::date)
from public.bookings b
join public.schedule s on s.id = b.schedule_id
where b.status = 'confirmed'
limit 7;

-- Progress notes by trainers
with
clients as (
  select id, full_name from public.profiles
  where id in (
    select id from auth.users where email in (
      'client1@ofkkt-fitness.test',
      'client2@ofkkt-fitness.test',
      'client3@ofkkt-fitness.test'
    )
  )
),
trainers as (
  select t.id, p.full_name
  from public.trainers t
  join public.profiles p on p.id = t.id
)
insert into public.progress_notes (client_id, trainer_id, note)
select
  (select id from clients limit 1),
  (select id from trainers limit 1),
  'Початкове оцінювання стану клієнта, план силових тренувань 3 рази на тиждень.'
union all
select
  (select id from clients offset 1 limit 1),
  (select id from trainers offset 1 limit 1),
  'Рекомендовано збільшити кардіо-навантаження та додати відновлювальні дні.'
union all
select
  (select id from clients offset 2 limit 1),
  (select id from trainers offset 2 limit 1),
  'Фокус на мобільність та розтяжку, легкі йога-сесії двічі на тиждень.';

commit;

