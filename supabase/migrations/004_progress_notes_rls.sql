-- RLS for progress_notes: trainer own notes, client read own, admin all

drop policy if exists "Progress notes select" on public.progress_notes;
drop policy if exists "Progress notes trainer modify own" on public.progress_notes;
drop policy if exists "Тренер редагує свої нотатки" on public.progress_notes;
drop policy if exists "Клієнт бачить свої нотатки" on public.progress_notes;
drop policy if exists "Адмін бачить всі нотатки" on public.progress_notes;

create policy "trainer_own_notes" on public.progress_notes
for all
using (trainer_id = auth.uid());

create policy "client_own_notes" on public.progress_notes
for select
using (client_id = auth.uid());

create policy "admin_all_notes" on public.progress_notes
for all
using ((auth.jwt()->'user_metadata'->>'role') = 'admin')
with check ((auth.jwt()->'user_metadata'->>'role') = 'admin');
