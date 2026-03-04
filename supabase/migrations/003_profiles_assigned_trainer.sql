-- Add assigned_trainer_id to profiles for admin-assigned trainer per client

alter table public.profiles
add column if not exists assigned_trainer_id uuid references public.trainers (id) on delete set null;

comment on column public.profiles.assigned_trainer_id is 'Trainer assigned to this client by admin';
