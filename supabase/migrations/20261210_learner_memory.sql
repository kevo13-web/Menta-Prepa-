-- Mémoire de l'élève et révisions espacées (coach IA Menta).
-- À coller une fois dans l'éditeur SQL Supabase. Sans effet si déjà exécuté.

-- 1. Ce que le coach retient d'une séance à l'autre :
--    erreurs, points faibles, objectifs, échéances (khôlles, DS...) et points forts.
create table if not exists public.learner_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('erreur', 'point_faible', 'objectif', 'echeance', 'point_fort')),
  subject text not null default '',
  content text not null check (char_length(content) between 2 and 400),
  due_on date,
  status text not null default 'active' check (status in ('active', 'resolu')),
  source_session_id uuid references public.coaching_sessions(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists learner_memory_user_status_idx on public.learner_memory(user_id, status, updated_at desc);

-- 2. Cartes de révision : une notion fragile = une petite question,
--    un indice, et comment vérifier. Reprogrammées par répétition espacée.
create table if not exists public.review_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject text not null default '',
  notion text not null check (char_length(notion) between 2 and 160),
  question text not null check (char_length(question) between 5 and 500),
  hint text not null default '',
  check_hint text not null default '',
  box smallint not null default 0 check (box between 0 and 6),
  due_on date not null default (current_date + 1),
  reviews integer not null default 0,
  lapses integer not null default 0,
  last_result text check (last_result in ('retrouve', 'avec_indice', 'pas_encore')),
  last_reviewed_at timestamptz,
  status text not null default 'active' check (status in ('active', 'maitrisee', 'archivee')),
  origin text not null default 'coach' check (origin in ('coach', 'eleve')),
  source_session_id uuid references public.coaching_sessions(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists review_cards_user_due_idx on public.review_cards(user_id, status, due_on);

alter table public.learner_memory enable row level security;
alter table public.review_cards enable row level security;

-- Chaque élève ne voit et ne modifie que ses propres données.
drop policy if exists "Users manage their own memory" on public.learner_memory;
create policy "Users manage their own memory"
on public.learner_memory for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own review cards" on public.review_cards;
create policy "Users manage their own review cards"
on public.review_cards for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
