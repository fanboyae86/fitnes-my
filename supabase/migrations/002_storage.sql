-- Avatars storage bucket for profile photos

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Публічний доступ до аватарів"
on storage.objects for select
using (bucket_id = 'avatars');

create policy "Авторизовані завантажують аватари"
on storage.objects for insert
with check (bucket_id = 'avatars' and auth.uid() is not null);

create policy "Авторизовані видаляють свої аватари"
on storage.objects for delete
using (bucket_id = 'avatars' and auth.uid() is not null);

