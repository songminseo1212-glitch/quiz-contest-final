-- 2026-12-13 20:40 KST
-- db/schema.sql: 퀴즈 대회 앱(qz_)의 DB 정의. 테이블, 제약, 인덱스, RLS, 정책, 함수, 권한.
--
-- 만든 방법: 실제 Supabase DB(마감 판이 쓰는 DB)에서 읽기 전용 조회(select)로 현재 정의를 뽑아 이었다.
--            db/migrations/001~007을 이어 붙인 것과는 비교만 했고, 이 파일에 섞지 않았다.
-- 들어간 것: public.qz_ 로 시작하는 테이블 7개와 qz_ 함수 15개, qz_private 스키마와 그 안의 함수 6개.
-- 안 들어간 것:
--   * 실제 데이터 행(INSERT, COPY 없음). 계정, 비밀 값, 키도 없음.
--   * 이 Supabase를 같이 쓰는 다른 앱(장보기)의 테이블, 함수, 권한.
--   * alter default privileges for role postgres revoke execute on functions from public;
--     (db/migrations/001_tables.sql 11줄). qz_ 이름이 아니라 DB 전체의 기본 권한을 바꾸는 문장이라 뺐다.
--     이 파일은 qz_ 함수마다 revoke all ... from public, anon, authenticated, service_role 을 따로 쓴다.
-- 표기: 같은 문장이 DB 버전마다 달라지는 것은 아래처럼 맞췄다.
--   * 테이블 권한 service_role 은 DB가 돌려준 권한 목록 대신 grant all 로 썼다(PG 17의 MAINTAIN 권한이 낮은 버전에서 막히지 않게).
--   * 문항 근거 비교에 쓰는 qz_private.norm_ws 의 보이지 않는 문자 모음은 문자 그대로가 아니라 \uXXXX 로 썼다.
--   * 다른 테이블을 가리키는 이름은 public. 을 붙였다.
-- 순서: 스키마, 테이블, 제약, 인덱스, RLS 켜기, 함수와 함수 권한, 테이블 권한, 정책.
-- 주의: 이 파일을 지금 쓰는 Supabase DB에 다시 실행하지 않는다(이미 있는 객체와 부딪힌다).

create schema if not exists qz_private;

revoke all on schema qz_private from public, anon, authenticated, service_role;

create table public.qz_attempt_items (
  attempt_id uuid not null,
  "position" smallint not null,
  question_id uuid not null,
  choice_order smallint[] not null
);

create table public.qz_attempts (
  id uuid default gen_random_uuid() not null,
  contest_id uuid not null,
  player_id uuid not null,
  started_at timestamp with time zone default now() not null,
  submitted_at timestamp with time zone,
  score integer,
  is_late boolean,
  leave_count integer default 0 not null
);

create table public.qz_contests (
  id uuid default gen_random_uuid() not null,
  setter_id uuid not null,
  title text not null,
  starts_at timestamp with time zone not null,
  ends_at timestamp with time zone not null,
  created_at timestamp with time zone default now() not null
);

create table public.qz_profiles (
  user_id uuid not null,
  display_name text not null,
  role text not null,
  created_at timestamp with time zone default now() not null
);

create table public.qz_questions (
  id uuid default gen_random_uuid() not null,
  contest_id uuid not null,
  body text not null,
  choices text[] not null,
  correct_choice smallint not null,
  approved boolean default false not null,
  criterion text default ''::text not null,
  evidence text default ''::text not null,
  evidence_source text default ''::text not null,
  origin text default 'manual'::text not null,
  created_at timestamp with time zone default now() not null
);

create table public.qz_responses (
  attempt_id uuid not null,
  question_id uuid not null,
  choice smallint not null
);

create table public.qz_sources (
  contest_id uuid not null,
  body text default ''::text not null,
  updated_at timestamp with time zone default now() not null
);

alter table only public.qz_attempt_items add constraint qz_attempt_items_pkey PRIMARY KEY (attempt_id, "position");

alter table only public.qz_attempt_items add constraint qz_attempt_items_attempt_id_question_id_key UNIQUE (attempt_id, question_id);

alter table only public.qz_attempt_items add constraint qz_attempt_items_choice_order_check CHECK (((array_ndims(choice_order) = 1) AND (cardinality(choice_order) = 4) AND (choice_order @> '{1,2,3,4}'::smallint[]) AND (choice_order <@ '{1,2,3,4}'::smallint[])));

alter table only public.qz_attempt_items add constraint qz_attempt_items_position_check CHECK ((("position" >= 1) AND ("position" <= 20)));

alter table only public.qz_attempt_items add constraint qz_attempt_items_attempt_id_fkey FOREIGN KEY (attempt_id) REFERENCES public.qz_attempts(id);

alter table only public.qz_attempt_items add constraint qz_attempt_items_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.qz_questions(id);

alter table only public.qz_attempts add constraint qz_attempts_pkey PRIMARY KEY (id);

alter table only public.qz_attempts add constraint qz_attempts_once UNIQUE (contest_id, player_id);

alter table only public.qz_attempts add constraint qz_attempts_leave_count_check CHECK ((leave_count >= 0));

alter table only public.qz_attempts add constraint qz_attempts_score_check CHECK ((score >= 0));

alter table only public.qz_attempts add constraint qz_attempts_submit_after_start CHECK ((submitted_at >= started_at));

alter table only public.qz_attempts add constraint qz_attempts_submit_state CHECK ((((submitted_at IS NULL) = (score IS NULL)) AND ((submitted_at IS NULL) = (is_late IS NULL))));

alter table only public.qz_attempts add constraint qz_attempts_contest_id_fkey FOREIGN KEY (contest_id) REFERENCES public.qz_contests(id);

alter table only public.qz_attempts add constraint qz_attempts_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.qz_profiles(user_id);

alter table only public.qz_contests add constraint qz_contests_pkey PRIMARY KEY (id);

alter table only public.qz_contests add constraint qz_contests_length CHECK ((((ends_at - starts_at) >= '00:06:00'::interval) AND ((ends_at - starts_at) <= '24:00:00'::interval)));

alter table only public.qz_contests add constraint qz_contests_title_check CHECK (((char_length(title) <= 100) AND (btrim(title) <> ''::text)));

alter table only public.qz_contests add constraint qz_contests_setter_id_fkey FOREIGN KEY (setter_id) REFERENCES public.qz_profiles(user_id);

alter table only public.qz_profiles add constraint qz_profiles_pkey PRIMARY KEY (user_id);

alter table only public.qz_profiles add constraint qz_profiles_display_name_check CHECK ((((char_length(display_name) >= 1) AND (char_length(display_name) <= 30)) AND (display_name = btrim(display_name)) AND (POSITION(('@'::text) IN (display_name)) = 0)));

alter table only public.qz_profiles add constraint qz_profiles_role_check CHECK ((role = ANY (ARRAY['setter'::text, 'player'::text])));

alter table only public.qz_profiles add constraint qz_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);

alter table only public.qz_questions add constraint qz_questions_pkey PRIMARY KEY (id);

alter table only public.qz_questions add constraint qz_questions_body_check CHECK ((btrim(body) <> ''::text));

alter table only public.qz_questions add constraint qz_questions_choices_check CHECK (((array_ndims(choices) = 1) AND (cardinality(choices) = 4) AND (array_position(choices, NULL::text) IS NULL)));

alter table only public.qz_questions add constraint qz_questions_correct_choice_check CHECK (((correct_choice >= 1) AND (correct_choice <= 4)));

alter table only public.qz_questions add constraint qz_questions_origin_check CHECK ((origin = ANY (ARRAY['manual'::text, 'ai'::text])));

alter table only public.qz_questions add constraint qz_questions_contest_id_fkey FOREIGN KEY (contest_id) REFERENCES public.qz_contests(id);

alter table only public.qz_responses add constraint qz_responses_pkey PRIMARY KEY (attempt_id, question_id);

alter table only public.qz_responses add constraint qz_responses_choice_check CHECK (((choice >= 1) AND (choice <= 4)));

alter table only public.qz_responses add constraint qz_responses_attempt_id_fkey FOREIGN KEY (attempt_id) REFERENCES public.qz_attempts(id);

alter table only public.qz_responses add constraint qz_responses_question_id_fkey FOREIGN KEY (question_id) REFERENCES public.qz_questions(id);

alter table only public.qz_sources add constraint qz_sources_pkey PRIMARY KEY (contest_id);

alter table only public.qz_sources add constraint qz_sources_body_check CHECK ((char_length(body) <= 20000));

alter table only public.qz_sources add constraint qz_sources_contest_id_fkey FOREIGN KEY (contest_id) REFERENCES public.qz_contests(id);

CREATE INDEX qz_attempts_player_id_idx ON public.qz_attempts USING btree (player_id);

CREATE INDEX qz_contests_created_at_idx ON public.qz_contests USING btree (created_at DESC);

CREATE INDEX qz_contests_setter_id_idx ON public.qz_contests USING btree (setter_id);

CREATE INDEX qz_questions_contest_id_idx ON public.qz_questions USING btree (contest_id);

alter table public.qz_attempt_items enable row level security;

alter table public.qz_attempts enable row level security;

alter table public.qz_contests enable row level security;

alter table public.qz_profiles enable row level security;

alter table public.qz_questions enable row level security;

alter table public.qz_responses enable row level security;

alter table public.qz_sources enable row level security;

CREATE OR REPLACE FUNCTION public.qz_approve_question(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_q public.qz_questions;
  v_source text;
  v_problem text;
begin
  select * into v_q from public.qz_questions where id = p_id;
  if not found then
    raise exception 'QZ_BLOCKED:문항을 찾을 수 없습니다.';
  end if;
  perform qz_private.lock_own_contest(v_q.contest_id, '문항을 승인할');
  -- 대회 행을 잠근 뒤에 다시 읽어, 잠그기 전에 고쳐진 내용을 검사한다.
  select * into v_q from public.qz_questions where id = p_id;
  if not found then
    raise exception 'QZ_BLOCKED:문항을 찾을 수 없습니다.';
  end if;
  select body into v_source from public.qz_sources where contest_id = v_q.contest_id;
  v_problem := qz_private.approval_problem(v_q, v_source);
  if v_problem is not null then
    raise exception 'QZ_BLOCKED:%', v_problem;
  end if;
  update public.qz_questions set approved = true where id = p_id;
end;
$function$;

revoke all on function public.qz_approve_question(p_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_approve_question(p_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_attempt_list(p_contest_id uuid)
 RETURNS TABLE(display_name text, started_at timestamp with time zone, submitted_at timestamp with time zone, score integer, is_late boolean, leave_count integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
begin
  if auth.uid() is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  if not exists (select 1 from public.qz_contests c where c.id = p_contest_id and c.setter_id = auth.uid()) then
    raise exception 'QZ_BLOCKED:그 대회의 출제자만 볼 수 있습니다.';
  end if;
  return query
    select p.display_name, a.started_at, a.submitted_at, a.score, a.is_late, a.leave_count
      from public.qz_attempts a
      join public.qz_profiles p on p.user_id = a.player_id
     where a.contest_id = p_contest_id
     order by a.started_at, p.display_name;
end;
$function$;

revoke all on function public.qz_attempt_list(p_contest_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_attempt_list(p_contest_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_attempt_questions(p_attempt_id uuid)
 RETURNS TABLE("position" smallint, question_id uuid, body text, choices jsonb, started_at timestamp with time zone, deadline timestamp with time zone, submitted boolean, leave_count integer, db_now timestamp with time zone)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select i.position,
         q.id,
         q.body,
         (select jsonb_agg(jsonb_build_object('no', t.no, 'text', q.choices[t.no]) order by t.ord)
            from unnest(i.choice_order) with ordinality as t(no, ord)),
         a.started_at,
         a.started_at + interval '5 minutes',
         a.submitted_at is not null,
         a.leave_count,
         now()
    from public.qz_attempts a
    join public.qz_attempt_items i on i.attempt_id = a.id
    join public.qz_questions q on q.id = i.question_id
   where a.id = p_attempt_id
     and a.player_id = (select auth.uid())
   order by i.position;
$function$;

revoke all on function public.qz_attempt_questions(p_attempt_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_attempt_questions(p_attempt_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_choose_role(p_display_name text, p_role text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_display_name, ''));
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  if exists (select 1 from public.qz_profiles where user_id = v_uid) then
    raise exception 'QZ_BLOCKED:이미 역할을 골랐습니다. 역할은 바꿀 수 없습니다.';
  end if;
  if p_role is null or p_role not in ('setter', 'player') then
    raise exception 'QZ_BLOCKED:역할은 출제자나 응시자 가운데 하나여야 합니다.';
  end if;
  if char_length(v_name) not between 1 and 30 then
    raise exception 'QZ_BLOCKED:표시 이름은 1자 이상 30자 이하여야 합니다.';
  end if;
  if position('@' in v_name) > 0 then
    raise exception 'QZ_BLOCKED:표시 이름에 @를 쓸 수 없습니다.';
  end if;

  -- 두 요청이 동시에 와도 먼저 들어간 행만 남는다(PRD F2-6).
  insert into public.qz_profiles (user_id, display_name, role)
  values (v_uid, v_name, p_role)
  on conflict (user_id) do nothing;
  if not found then
    raise exception 'QZ_BLOCKED:이미 역할을 골랐습니다. 역할은 바꿀 수 없습니다.';
  end if;
end;
$function$;

revoke all on function public.qz_choose_role(p_display_name text, p_role text) from public, anon, authenticated, service_role;

grant execute on function public.qz_choose_role(p_display_name text, p_role text) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_contest_summary(p_contest_id uuid)
 RETURNS TABLE(title text, starts_at timestamp with time zone, ends_at timestamp with time zone, approved_count integer, db_now timestamp with time zone, my_attempt_id uuid, my_state text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select c.title,
         c.starts_at,
         c.ends_at,
         (select count(*)::int from public.qz_questions q where q.contest_id = c.id and q.approved),
         now(),
         a.id,
         case when (select auth.uid()) is null then null
              when a.id is null then 'none'
              when a.submitted_at is null then 'in_progress'
              else 'submitted' end
    from public.qz_contests c
    left join public.qz_attempts a on a.contest_id = c.id and a.player_id = (select auth.uid())
   where c.id = p_contest_id;
$function$;

revoke all on function public.qz_contest_summary(p_contest_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_contest_summary(p_contest_id uuid) to anon;

grant execute on function public.qz_contest_summary(p_contest_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_create_contest(p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_problem text;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  if not exists (select 1 from public.qz_profiles where user_id = v_uid and role = 'setter') then
    raise exception 'QZ_BLOCKED:출제자만 대회를 열 수 있습니다.';
  end if;
  v_problem := qz_private.contest_problem(p_title, p_starts_at, p_ends_at);
  if v_problem is not null then
    raise exception 'QZ_BLOCKED:%', v_problem;
  end if;

  insert into public.qz_contests (setter_id, title, starts_at, ends_at)
  values (v_uid, btrim(p_title), p_starts_at, p_ends_at)
  returning id into v_id;
  return v_id;
end;
$function$;

revoke all on function public.qz_create_contest(p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone) from public, anon, authenticated, service_role;

grant execute on function public.qz_create_contest(p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_delete_question(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_contest_id uuid;
begin
  select contest_id into v_contest_id from public.qz_questions where id = p_id;
  if not found then
    raise exception 'QZ_BLOCKED:문항을 찾을 수 없습니다.';
  end if;
  perform qz_private.lock_own_contest(v_contest_id, '문항을 지울');
  delete from public.qz_questions where id = p_id;
end;
$function$;

revoke all on function public.qz_delete_question(p_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_delete_question(p_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_leaderboard(p_contest_id uuid)
 RETURNS TABLE(rank integer, display_name text, score integer, elapsed integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (rank() over (order by t.score desc, t.elapsed asc))::int,
         t.display_name,
         t.score,
         t.elapsed
    from (
      select p.display_name,
             a.score,
             floor(extract(epoch from a.submitted_at - a.started_at))::int as elapsed
        from public.qz_attempts a
        join public.qz_profiles p on p.user_id = a.player_id
       where a.contest_id = p_contest_id
         and a.submitted_at is not null
         and a.is_late = false
    ) t
   order by 1, t.display_name;
$function$;

revoke all on function public.qz_leaderboard(p_contest_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_leaderboard(p_contest_id uuid) to anon;

grant execute on function public.qz_leaderboard(p_contest_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_my_result(p_contest_id uuid)
 RETURNS TABLE(score integer, is_late boolean, elapsed integer, revealed boolean, "position" smallint, body text, my_choice_text text, correct_choice_text text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select a.score,
         a.is_late,
         floor(extract(epoch from a.submitted_at - a.started_at))::int,
         now() >= c.ends_at + interval '5 minutes',
         i.position,
         q.body,
         q.choices[r.choice],
         case when now() >= c.ends_at + interval '5 minutes' then q.choices[q.correct_choice] end
    from public.qz_attempts a
    join public.qz_contests c on c.id = a.contest_id
    join public.qz_attempt_items i on i.attempt_id = a.id
    join public.qz_questions q on q.id = i.question_id
    left join public.qz_responses r on r.attempt_id = a.id and r.question_id = q.id
   where a.contest_id = p_contest_id
     and a.player_id = (select auth.uid())
     and a.submitted_at is not null
   order by i.position;
$function$;

revoke all on function public.qz_my_result(p_contest_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_my_result(p_contest_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_record_leave(p_attempt_id uuid)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_count integer;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  update public.qz_attempts
     set leave_count = leave_count + 1
   where id = p_attempt_id and player_id = v_uid and submitted_at is null
  returning leave_count into v_count;
  if v_count is null then
    raise exception 'QZ_BLOCKED:응시 중인 내 응시가 아닙니다.';
  end if;
  return v_count;
end;
$function$;

revoke all on function public.qz_record_leave(p_attempt_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_record_leave(p_attempt_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_save_question(p_contest_id uuid, p_id uuid, p_body text, p_choices text[], p_correct_choice smallint, p_criterion text, p_evidence text, p_evidence_source text, p_origin text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_id uuid;
begin
  perform qz_private.lock_own_contest(p_contest_id, '문항을 저장할');
  if p_body is null or btrim(p_body) = '' then
    raise exception 'QZ_BLOCKED:본문을 넣어 주세요.';
  end if;
  if p_choices is null or array_ndims(p_choices) is distinct from 1 or cardinality(p_choices) <> 4
     or array_position(p_choices, null) is not null then
    raise exception 'QZ_BLOCKED:선택지는 4개여야 합니다.';
  end if;
  if exists (select 1 from unnest(p_choices) c where btrim(c) = '') then
    raise exception 'QZ_BLOCKED:선택지를 모두 채워 주세요.';
  end if;
  if p_correct_choice is null or p_correct_choice not between 1 and 4 then
    raise exception 'QZ_BLOCKED:정답은 1에서 4 사이 번호여야 합니다.';
  end if;
  if p_origin is null or p_origin not in ('manual', 'ai') then
    raise exception 'QZ_BLOCKED:문항을 만든 방식이 올바르지 않습니다.';
  end if;

  if p_id is null then
    insert into public.qz_questions
      (contest_id, body, choices, correct_choice, criterion, evidence, evidence_source, origin)
    values
      (p_contest_id, p_body, p_choices, p_correct_choice,
       coalesce(p_criterion, ''), coalesce(p_evidence, ''), coalesce(p_evidence_source, ''), p_origin)
    returning id into v_id;
  else
    update public.qz_questions
       set body = p_body, choices = p_choices, correct_choice = p_correct_choice,
           criterion = coalesce(p_criterion, ''), evidence = coalesce(p_evidence, ''),
           evidence_source = coalesce(p_evidence_source, ''), approved = false
     where id = p_id and contest_id = p_contest_id
    returning id into v_id;
    if v_id is null then
      raise exception 'QZ_BLOCKED:문항을 찾을 수 없습니다.';
    end if;
  end if;
  return v_id;
end;
$function$;

revoke all on function public.qz_save_question(p_contest_id uuid, p_id uuid, p_body text, p_choices text[], p_correct_choice smallint, p_criterion text, p_evidence text, p_evidence_source text, p_origin text) from public, anon, authenticated, service_role;

grant execute on function public.qz_save_question(p_contest_id uuid, p_id uuid, p_body text, p_choices text[], p_correct_choice smallint, p_criterion text, p_evidence text, p_evidence_source text, p_origin text) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_save_source(p_contest_id uuid, p_body text)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_body text := coalesce(p_body, '');
  v_count integer;
begin
  perform qz_private.lock_own_contest(p_contest_id, '자료를 바꿀');
  if char_length(v_body) > 20000 then
    raise exception 'QZ_BLOCKED:자료는 20,000자 이하여야 합니다.';
  end if;

  insert into public.qz_sources (contest_id, body, updated_at)
  values (p_contest_id, v_body, now())
  on conflict (contest_id) do update set body = excluded.body, updated_at = now();

  update public.qz_questions q
     set approved = false
   where q.contest_id = p_contest_id
     and q.approved
     and strpos(qz_private.norm_ws(v_body), qz_private.norm_ws(q.evidence)) = 0;
  get diagnostics v_count = row_count;
  return v_count;
end;
$function$;

revoke all on function public.qz_save_source(p_contest_id uuid, p_body text) from public, anon, authenticated, service_role;

grant execute on function public.qz_save_source(p_contest_id uuid, p_body text) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_start_attempt(p_contest_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_role text;
  v_contest public.qz_contests;
  v_count integer;
  v_id uuid;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  select role into v_role from public.qz_profiles where user_id = v_uid;
  if v_role is distinct from 'player' then
    raise exception 'QZ_BLOCKED:응시자만 응시할 수 있습니다.';
  end if;
  select * into v_contest from public.qz_contests where id = p_contest_id;
  if not found then
    raise exception 'QZ_BLOCKED:대회를 찾을 수 없습니다.';
  end if;
  if now() < v_contest.starts_at then
    raise exception 'QZ_BLOCKED:아직 시작하지 않은 대회입니다.';
  end if;
  if now() >= v_contest.ends_at then
    raise exception 'QZ_BLOCKED:이미 끝난 대회입니다.';
  end if;
  -- 시작한 대회는 문항을 바꿀 수 없으므로(004) 이 개수는 응시 도중에 달라지지 않는다.
  select count(*) into v_count from public.qz_questions where contest_id = p_contest_id and approved;
  if v_count < 5 or v_count > 20 then
    raise exception 'QZ_BLOCKED:승인한 문항이 5개에서 20개여야 응시할 수 있습니다.';
  end if;

  -- 같은 사람이 동시에 두 번 보내도 UNIQUE(contest_id, player_id)가 1개만 남기고, 나머지는 여기서 막힌다.
  insert into public.qz_attempts (contest_id, player_id)
  values (p_contest_id, v_uid)
  on conflict (contest_id, player_id) do nothing
  returning id into v_id;
  if v_id is null then
    raise exception 'QZ_BLOCKED:이미 응시했습니다.';
  end if;

  -- 문항 순서도 선택지 순서도 지금 한 번 섞어 저장한다. 다시 들어와도 같은 순서가 나온다.
  -- 선택지 순서의 부분 질의는 문항 q를 참조해 문항마다 따로 계산되게 한다.
  insert into public.qz_attempt_items (attempt_id, position, question_id, choice_order)
  select v_id,
         (row_number() over (order by q.r))::smallint,
         q.id,
         (select array_agg(g::smallint order by random()) from generate_series(1, 4) g where q.id is not null)
    from (
      select id, random() as r
        from public.qz_questions
       where contest_id = p_contest_id and approved
    ) q;
  return v_id;
end;
$function$;

revoke all on function public.qz_start_attempt(p_contest_id uuid) from public, anon, authenticated, service_role;

grant execute on function public.qz_start_attempt(p_contest_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_submit(p_attempt_id uuid, p_answers jsonb)
 RETURNS TABLE(score integer, is_late boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
#variable_conflict use_column
declare
  v_uid uuid := auth.uid();
  v_attempt public.qz_attempts;
  v_total integer;
  v_distinct integer;
  v_score integer;
  v_late boolean;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  -- 응시 행을 잠가, 같은 응시를 동시에 두 번 내도 한 번만 받는다.
  select * into v_attempt from public.qz_attempts a where a.id = p_attempt_id and a.player_id = v_uid for update;
  if not found then
    raise exception 'QZ_BLOCKED:내 응시가 아닙니다.';
  end if;
  if v_attempt.submitted_at is not null then
    raise exception 'QZ_BLOCKED:이미 제출했습니다.';
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'array' then
    raise exception 'QZ_BLOCKED:답안 형식이 올바르지 않습니다.';
  end if;
  if exists (select 1 from jsonb_array_elements(p_answers) e where jsonb_typeof(e) <> 'object') then
    raise exception 'QZ_BLOCKED:답안 형식이 올바르지 않습니다.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_answers) e
    where jsonb_typeof(e->'question_id') is distinct from 'string'
       or (e->>'question_id') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or jsonb_typeof(e->'choice') is distinct from 'number'
       or (e->>'choice') !~ '^[1-4]$'
  ) then
    raise exception 'QZ_BLOCKED:답안 형식이 올바르지 않습니다. 선택은 1에서 4 사이의 정수여야 합니다.';
  end if;
  select count(*), count(distinct lower(e->>'question_id')) into v_total, v_distinct
    from jsonb_array_elements(p_answers) e;
  if v_total <> v_distinct then
    raise exception 'QZ_BLOCKED:같은 문항에 답이 두 번 있습니다.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_answers) e
    where not exists (
      select 1 from public.qz_attempt_items i
      where i.attempt_id = p_attempt_id and i.question_id = (e->>'question_id')::uuid
    )
  ) then
    raise exception 'QZ_BLOCKED:이 응시의 문항이 아닌 답이 있습니다.';
  end if;

  insert into public.qz_responses (attempt_id, question_id, choice)
  select p_attempt_id, (e->>'question_id')::uuid, (e->>'choice')::smallint
    from jsonb_array_elements(p_answers) e;

  v_late := now() > v_attempt.started_at + interval '5 minutes';
  if v_late then
    v_score := 0;
  else
    select count(*) into v_score
      from public.qz_responses r
      join public.qz_questions q on q.id = r.question_id
     where r.attempt_id = p_attempt_id and r.choice = q.correct_choice;
  end if;

  update public.qz_attempts
     set submitted_at = now(), score = v_score, is_late = v_late
   where id = p_attempt_id;

  return query select v_score, v_late;
end;
$function$;

revoke all on function public.qz_submit(p_attempt_id uuid, p_answers jsonb) from public, anon, authenticated, service_role;

grant execute on function public.qz_submit(p_attempt_id uuid, p_answers jsonb) to authenticated;

CREATE OR REPLACE FUNCTION public.qz_update_contest(p_id uuid, p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_contest public.qz_contests;
  v_problem text;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  select * into v_contest from public.qz_contests where id = p_id for update;
  if not found then
    raise exception 'QZ_BLOCKED:대회를 찾을 수 없습니다.';
  end if;
  if v_contest.setter_id <> v_uid then
    raise exception 'QZ_BLOCKED:내 대회만 고칠 수 있습니다.';
  end if;
  if now() >= v_contest.starts_at then
    raise exception 'QZ_BLOCKED:시작한 대회는 고칠 수 없습니다.';
  end if;
  v_problem := qz_private.contest_problem(p_title, p_starts_at, p_ends_at);
  if v_problem is not null then
    raise exception 'QZ_BLOCKED:%', v_problem;
  end if;

  update public.qz_contests
     set title = btrim(p_title), starts_at = p_starts_at, ends_at = p_ends_at
   where id = p_id;
end;
$function$;

revoke all on function public.qz_update_contest(p_id uuid, p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone) from public, anon, authenticated, service_role;

grant execute on function public.qz_update_contest(p_id uuid, p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone) to authenticated;

CREATE OR REPLACE FUNCTION qz_private.approval_problem(q public.qz_questions, p_source text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare
  v_ev text := qz_private.norm_ws(q.evidence);
  v_src text := qz_private.norm_ws(p_source);
begin
  if (qz_private.norm_ws(q.body) || ' ' || (select string_agg(qz_private.norm_ws(c), ' ') from unnest(q.choices) c))
       ~ '(가장|최초|최고|제일|최대|최소)'
     and qz_private.norm_ws(q.criterion) = '' then
    return '최상급 표현(가장, 최초, 최고, 제일, 최대, 최소)이 있어 판단 기준이 필요합니다.';
  end if;
  if v_ev = '' then
    return '근거 문장이 비어 있습니다.';
  end if;
  if v_ev !~ '[[:alnum:]]' then
    return '근거 문장에 글자나 숫자가 없습니다.';
  end if;
  if v_src = '' then
    return '자료가 비어 있습니다.';
  end if;
  if strpos(v_src, v_ev) = 0 then
    return '근거 문장이 자료에 없습니다.';
  end if;
  if qz_private.norm_ws(q.evidence_source) = '' then
    return '근거의 출처가 비어 있습니다.';
  end if;
  if exists (select 1 from unnest(q.choices) c where qz_private.norm_ws(c) = '')
     or (select count(distinct lower(normalize(qz_private.norm_ws(c), NFKC))) from unnest(q.choices) c) < 4 then
    return '선택지가 비어 있거나 서로 같은 것이 있습니다.';
  end if;
  return null;
end;
$function$;

revoke all on function qz_private.approval_problem(q public.qz_questions, p_source text) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION qz_private.contest_problem(p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if p_title is null or char_length(btrim(p_title)) not between 1 and 100 then
    return '제목은 1자 이상 100자 이하여야 합니다.';
  end if;
  if p_starts_at is null or p_ends_at is null then
    return '시작 시각과 종료 시각을 넣어 주세요.';
  end if;
  if p_starts_at < date_trunc('minute', now()) then
    return '시작 시각은 지금 이후여야 합니다.';
  end if;
  if p_ends_at - p_starts_at < interval '6 minutes' or p_ends_at - p_starts_at > interval '24 hours' then
    return '대회 길이는 6분 이상 24시간 이하여야 합니다.';
  end if;
  return null;
end;
$function$;

revoke all on function qz_private.contest_problem(p_title text, p_starts_at timestamp with time zone, p_ends_at timestamp with time zone) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION qz_private.is_attempt_owner(attempt_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.qz_attempts a
    where a.id = $1 and a.player_id = (select auth.uid())
  );
$function$;

revoke all on function qz_private.is_attempt_owner(attempt_id uuid) from public, anon, authenticated, service_role;

grant execute on function qz_private.is_attempt_owner(attempt_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION qz_private.is_contest_setter(contest_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select exists (
    select 1 from public.qz_contests c
    where c.id = $1 and c.setter_id = (select auth.uid())
  );
$function$;

revoke all on function qz_private.is_contest_setter(contest_id uuid) from public, anon, authenticated, service_role;

grant execute on function qz_private.is_contest_setter(contest_id uuid) to authenticated;

CREATE OR REPLACE FUNCTION qz_private.lock_own_contest(p_contest_id uuid, p_what text)
 RETURNS public.qz_contests
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_uid uuid := auth.uid();
  v_contest public.qz_contests;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  select * into v_contest from public.qz_contests where id = p_contest_id for update;
  if not found then
    raise exception 'QZ_BLOCKED:대회를 찾을 수 없습니다.';
  end if;
  if v_contest.setter_id <> v_uid then
    raise exception 'QZ_BLOCKED:내 대회만 고칠 수 있습니다.';
  end if;
  if now() >= v_contest.starts_at then
    raise exception using message = 'QZ_BLOCKED:시작한 대회는 ' || p_what || ' 수 없습니다.';
  end if;
  return v_contest;
end;
$function$;

revoke all on function qz_private.lock_own_contest(p_contest_id uuid, p_what text) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION qz_private.norm_ws(t text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
  select btrim(regexp_replace(
    normalize(
      regexp_replace(coalesce(t, ''),
        '[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B-\u200F\u202A-\u202E\u2060-\u206F\u3164\uFE00-\uFE0F\uFEFF\uFFA0]',
        '', 'g'),
      NFC),
    '\s+', ' ', 'g'));
$function$;

revoke all on function qz_private.norm_ws(t text) from public, anon, authenticated, service_role;

revoke all on table public.qz_attempt_items from public, anon, authenticated;
grant SELECT on table public.qz_attempt_items to authenticated;
grant all on table public.qz_attempt_items to service_role;

revoke all on table public.qz_attempts from public, anon, authenticated;
grant SELECT on table public.qz_attempts to authenticated;
grant all on table public.qz_attempts to service_role;

revoke all on table public.qz_contests from public, anon, authenticated;
grant SELECT on table public.qz_contests to anon;
grant SELECT on table public.qz_contests to authenticated;
grant all on table public.qz_contests to service_role;

revoke all on table public.qz_profiles from public, anon, authenticated;
grant SELECT on table public.qz_profiles to authenticated;
grant all on table public.qz_profiles to service_role;

revoke all on table public.qz_questions from public, anon, authenticated;
grant SELECT on table public.qz_questions to authenticated;
grant all on table public.qz_questions to service_role;

revoke all on table public.qz_responses from public, anon, authenticated;
grant SELECT on table public.qz_responses to authenticated;
grant all on table public.qz_responses to service_role;

revoke all on table public.qz_sources from public, anon, authenticated;
grant SELECT on table public.qz_sources to authenticated;
grant all on table public.qz_sources to service_role;

create policy qz_attempt_items_select_own on public.qz_attempt_items as permissive for select to authenticated
  using (qz_private.is_attempt_owner(attempt_id));

create policy qz_attempts_select_own_or_setter on public.qz_attempts as permissive for select to authenticated
  using (((player_id = ( SELECT auth.uid() AS uid)) OR qz_private.is_contest_setter(contest_id)));

create policy qz_contests_select_all on public.qz_contests as permissive for select to anon, authenticated
  using (true);

create policy qz_profiles_select_own on public.qz_profiles as permissive for select to authenticated
  using ((user_id = ( SELECT auth.uid() AS uid)));

create policy qz_questions_select_setter on public.qz_questions as permissive for select to authenticated
  using (qz_private.is_contest_setter(contest_id));

create policy qz_responses_select_own on public.qz_responses as permissive for select to authenticated
  using (qz_private.is_attempt_owner(attempt_id));

create policy qz_sources_select_setter on public.qz_sources as permissive for select to authenticated
  using (qz_private.is_contest_setter(contest_id));
