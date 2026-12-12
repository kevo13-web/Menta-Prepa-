-- Correctifs de sécurité (audit du 12 déc. 2026).
-- Compatible avec les données existantes : aucune suppression, aucune colonne retirée.
-- Rejouable sans effet de bord (drop ... if exists / create or replace).

-- ---------------------------------------------------------------------------
-- 1. Droits SQL (F-11). La RLS bloquait déjà ces accès ; on retire les droits
--    inutiles pour qu'une future policy mal ciblée n'ouvre rien aux visiteurs.
--    La lecture (SELECT) reste accordée à anon : la RLS la vide, et la retirer
--    transformerait des résultats vides en erreurs côté navigateur.
-- ---------------------------------------------------------------------------
revoke insert, update, delete, truncate, trigger, references on all tables in schema public from anon;
revoke truncate, trigger, references on all tables in schema public from authenticated;
alter default privileges for role postgres in schema public revoke insert, update, delete, truncate, trigger, references on tables from anon;
alter default privileges for role postgres in schema public revoke truncate, trigger, references on tables from authenticated;

-- ---------------------------------------------------------------------------
-- 2. Limites de taille (F-03). Valeurs très au-dessus de l'usage réel
--    (plus grosse fiche : 30 Ko ; plus gros planning : 5 Ko).
-- ---------------------------------------------------------------------------
alter table public.study_sheets drop constraint if exists study_sheets_size_limits;
alter table public.study_sheets add constraint study_sheets_size_limits check (
  pg_column_size(content) <= 1048576
  and char_length(title) <= 300 and char_length(subject) <= 120 and char_length(folder) <= 120
  and coalesce(char_length(chapter), 0) <= 300 and coalesce(char_length(source_label), 0) <= 6000
  and coalesce(char_length(source_path), 0) <= 600
) not valid;
alter table public.study_sheets validate constraint study_sheets_size_limits;

alter table public.user_progress drop constraint if exists user_progress_size_limits;
alter table public.user_progress add constraint user_progress_size_limits check (pg_column_size(value) <= 524288 and char_length(key) <= 120) not valid;
alter table public.user_progress validate constraint user_progress_size_limits;

alter table public.site_customizations drop constraint if exists site_customizations_size_limits;
alter table public.site_customizations add constraint site_customizations_size_limits check (pg_column_size(settings) <= 262144) not valid;
alter table public.site_customizations validate constraint site_customizations_size_limits;

alter table public.learner_profiles drop constraint if exists learner_profiles_size_limits;
alter table public.learner_profiles add constraint learner_profiles_size_limits check (
  pg_column_size(answers) + pg_column_size(levers) + pg_column_size(preferences) + pg_column_size(goal) <= 65536
  and cardinality(priorities) <= 50
) not valid;
alter table public.learner_profiles validate constraint learner_profiles_size_limits;

alter table public.coaching_sessions drop constraint if exists coaching_sessions_size_limits;
alter table public.coaching_sessions add constraint coaching_sessions_size_limits check (coalesce(char_length(title), 0) <= 200) not valid;
alter table public.coaching_sessions validate constraint coaching_sessions_size_limits;

alter table public.learner_memory drop constraint if exists learner_memory_size_limits;
alter table public.learner_memory add constraint learner_memory_size_limits check (char_length(subject) <= 120) not valid;
alter table public.learner_memory validate constraint learner_memory_size_limits;

alter table public.review_cards drop constraint if exists review_cards_size_limits;
alter table public.review_cards add constraint review_cards_size_limits check (char_length(subject) <= 120 and char_length(hint) <= 600 and char_length(check_hint) <= 600) not valid;
alter table public.review_cards validate constraint review_cards_size_limits;

-- ---------------------------------------------------------------------------
-- 3. Plafond de lignes par élève (F-03). Schéma « private » : non exposé par l'API.
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create or replace function private.enforce_row_cap()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_limit integer := tg_argv[0]::integer;
  v_count integer;
begin
  -- upsert d'une clé existante : ce n'est pas une nouvelle ligne, on ne compte pas.
  if tg_table_name = 'user_progress'
     and exists (select 1 from public.user_progress where user_id = new.user_id and key = new.key) then
    return new;
  end if;
  execute format('select count(*) from %I.%I where user_id = $1', tg_table_schema, tg_table_name)
    into v_count using new.user_id;
  if v_count >= v_limit then
    raise exception 'ROW_LIMIT_REACHED' using errcode = 'P0001', hint = tg_table_name || ' : ' || v_limit;
  end if;
  return new;
end;
$$;
revoke all on function private.enforce_row_cap() from public, anon, authenticated;

drop trigger if exists row_cap on public.study_sheets;
create trigger row_cap before insert on public.study_sheets for each row execute function private.enforce_row_cap('1000');
drop trigger if exists row_cap on public.user_progress;
create trigger row_cap before insert on public.user_progress for each row execute function private.enforce_row_cap('300');
drop trigger if exists row_cap on public.learner_memory;
create trigger row_cap before insert on public.learner_memory for each row execute function private.enforce_row_cap('5000');
drop trigger if exists row_cap on public.review_cards;
create trigger row_cap before insert on public.review_cards for each row execute function private.enforce_row_cap('5000');
drop trigger if exists row_cap on public.coaching_sessions;
create trigger row_cap before insert on public.coaching_sessions for each row execute function private.enforce_row_cap('2000');

-- ---------------------------------------------------------------------------
-- 4. Quota de stockage par élève (F-03) : 300 Mo et 2 000 fichiers de cours,
--    30 Mo d'images de personnalisation. Plus gros usage actuel : 50 Mo.
-- ---------------------------------------------------------------------------
create or replace function private.storage_room_left(p_bucket text, p_max_bytes bigint, p_max_files integer)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum((o.metadata->>'size')::bigint), 0) < p_max_bytes and count(*) < p_max_files
  from storage.objects o
  where o.bucket_id = p_bucket
    and (storage.foldername(o.name))[1] = (select auth.uid())::text;
$$;
revoke all on function private.storage_room_left(text, bigint, integer) from public, anon;
grant execute on function private.storage_room_left(text, bigint, integer) to authenticated;

drop policy if exists "Users upload their own study sources" on storage.objects;
create policy "Users upload their own study sources"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'study-sources'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and private.storage_room_left('study-sources', 314572800, 2000)
);

drop policy if exists "Users upload their own site images" on storage.objects;
create policy "Users upload their own site images"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'site-perso'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and private.storage_room_left('site-perso', 31457280, 200)
);

-- ---------------------------------------------------------------------------
-- 5. Plafond global quotidien des fonctions IA pour l'offre gratuite (F-02) :
--    des comptes créés en masse ne peuvent plus vider le crédit OpenAI à eux seuls.
-- ---------------------------------------------------------------------------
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
  v_free_today integer;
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

  if v_tier = 'gratuit' then
    select coalesce(sum(a.used), 0) into v_free_today
    from public.ai_usage a
    left join public.profiles p on p.id = a.user_id
    where a.day = v_day
      and (p.id is null or p.subscription_status not in ('active', 'trialing') or p.plan = 'gratuit');
    if v_free_today >= 3000 then
      return jsonb_build_object('allowed', false, 'limit', v_limit, 'reason', 'global');
    end if;
  end if;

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
