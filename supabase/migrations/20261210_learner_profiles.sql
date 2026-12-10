-- Profil d'apprentissage Menta (questionnaire d'inscription).
-- Une ligne par élève, effaçable par l'élève ; utilisée par le coach IA.
create table if not exists public.learner_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  version smallint not null default 1,
  answers jsonb not null default '{}'::jsonb,
  levers jsonb not null default '{}'::jsonb,
  priorities text[] not null default '{}'::text[],
  preferences jsonb not null default '{}'::jsonb,
  goal jsonb not null default '{}'::jsonb,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.learner_profiles enable row level security;

drop policy if exists "Users read their own learner profile" on public.learner_profiles;
create policy "Users read their own learner profile"
on public.learner_profiles for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users create their own learner profile" on public.learner_profiles;
create policy "Users create their own learner profile"
on public.learner_profiles for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users update their own learner profile" on public.learner_profiles;
create policy "Users update their own learner profile"
on public.learner_profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users delete their own learner profile" on public.learner_profiles;
create policy "Users delete their own learner profile"
on public.learner_profiles for delete to authenticated
using ((select auth.uid()) = user_id);
