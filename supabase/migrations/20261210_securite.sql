-- Correctifs de sécurité (audit du 10 déc. 2026).
-- À coller une fois dans l'éditeur SQL Supabase. Sans effet si déjà exécuté.

-- 1. CRITIQUE : un élève pouvait modifier lui-même son offre.
--    La policy « Users can update their own profile » autorisait toutes les colonnes,
--    donc plan = 'prepa_pro' et subscription_status = 'active' depuis le navigateur.
--    Désormais seules les colonnes du cursus et le nom sont modifiables par l'élève ;
--    l'offre, le statut et les identifiants Stripe ne changent que côté serveur (webhook Stripe).
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, study_type, study_track, school_level, specialties, study_options, updated_at)
  on public.profiles to authenticated;

-- 2. Tables lues seulement par l'élève : on retire aussi les droits d'écriture inutiles.
revoke insert, update, delete on public.coaching_usage, public.coaching_requests, public.coaching_messages from anon, authenticated;

-- 3. Fonctions internes appelables depuis l'API publique : on retire l'accès.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.coaching_reserve(uuid, uuid) from public, anon;

-- 4. Quotas quotidiens pour les fonctions IA hors coach (planning, fiches, correction, emploi du temps).
--    Avant : appels OpenAI illimités pour n'importe quel compte gratuit.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  kind text not null check (kind in ('planning', 'sheets', 'quiz', 'timetable')),
  used integer not null default 0,
  primary key (user_id, day, kind)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant select on public.ai_usage to authenticated;

drop policy if exists "Users read their own ai usage" on public.ai_usage;
create policy "Users read their own ai usage"
on public.ai_usage for select to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.ai_take(p_kind text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_day date := (now() at time zone 'Europe/Paris')::date;
  v_tier text := 'gratuit';
  v_limit integer;
  v_used integer;
begin
  if v_user is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_kind not in ('planning', 'sheets', 'quiz', 'timetable') then raise exception 'KIND_INVALID'; end if;

  select case when subscription_status in ('active', 'trialing') then plan else 'gratuit' end
    into v_tier from public.profiles where id = v_user;
  v_tier := coalesce(v_tier, 'gratuit');

  v_limit := case p_kind
    when 'planning'  then case v_tier when 'prepa_pro' then 50  when 'etudiant_plus' then 25  else 8  end
    when 'sheets'    then case v_tier when 'prepa_pro' then 40  when 'etudiant_plus' then 20  else 4  end
    when 'quiz'      then case v_tier when 'prepa_pro' then 400 when 'etudiant_plus' then 200 else 40 end
    when 'timetable' then case v_tier when 'prepa_pro' then 20  when 'etudiant_plus' then 10  else 3  end
  end;

  insert into public.ai_usage (user_id, day, kind, used) values (v_user, v_day, p_kind, 1)
  on conflict (user_id, day, kind) do update set used = public.ai_usage.used + 1
  where public.ai_usage.used < v_limit
  returning used into v_used;

  if v_used is null then
    return jsonb_build_object('allowed', false, 'limit', v_limit);
  end if;
  return jsonb_build_object('allowed', true, 'used', v_used, 'limit', v_limit);
end;
$$;

revoke execute on function public.ai_take(text) from public, anon;
grant execute on function public.ai_take(text) to authenticated;
