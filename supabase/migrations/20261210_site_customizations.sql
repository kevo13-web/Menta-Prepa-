-- Personnalisation du site par l'élève (thème, stickers, images de fond).
-- Une ligne par élève ; les images sont dans le bucket privé « site-perso »,
-- rangées dans un dossier au nom de l'élève (<user_id>/<fichier>).
create table if not exists public.site_customizations (
  user_id uuid primary key references auth.users(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_customizations enable row level security;

drop policy if exists "Users read their own site customization" on public.site_customizations;
create policy "Users read their own site customization"
on public.site_customizations for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users create their own site customization" on public.site_customizations;
create policy "Users create their own site customization"
on public.site_customizations for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their own site customization" on public.site_customizations;
create policy "Users update their own site customization"
on public.site_customizations for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their own site customization" on public.site_customizations;
create policy "Users delete their own site customization"
on public.site_customizations for delete to authenticated
using ((select auth.uid()) = user_id);

-- Bucket privé : 2 Mo maximum par image, formats image courants uniquement.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-perso', 'site-perso', false, 2097152, array['image/webp', 'image/jpeg', 'image/png', 'image/gif'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users read their own site images" on storage.objects;
create policy "Users read their own site images"
on storage.objects for select to authenticated
using (bucket_id = 'site-perso' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users upload their own site images" on storage.objects;
create policy "Users upload their own site images"
on storage.objects for insert to authenticated
with check (bucket_id = 'site-perso' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "Users delete their own site images" on storage.objects;
create policy "Users delete their own site images"
on storage.objects for delete to authenticated
using (bucket_id = 'site-perso' and (storage.foldername(name))[1] = (select auth.uid())::text);
