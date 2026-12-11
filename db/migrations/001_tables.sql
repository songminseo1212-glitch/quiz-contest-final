-- 2026-12-12 00:15 KST
-- 작업 2: qz_ 테이블과 제약, 권한, RLS, qz_private 보조 함수 (DESIGN 5.1, 5.2절)
-- 쓰기는 이후 작업의 SECURITY DEFINER 함수로만 한다. 여기서는 anon, authenticated의 테이블 쓰기 권한을 주지 않는다.

-- 보조 함수 스키마. PostgREST에 노출하지 않는다.
create schema if not exists qz_private;
revoke all on schema qz_private from public, anon, authenticated;

-- 이후 postgres가 만드는 함수에 PUBLIC 실행 권한을 주지 않는다.
-- 스키마를 지정(IN SCHEMA)하면 PUBLIC 실행 권한이 회수되지 않는다(EVIDENCE.md 사례 3).
alter default privileges for role postgres revoke execute on functions from public;

-- 테이블 -------------------------------------------------------------------

create table public.qz_profiles (
  user_id uuid primary key references auth.users (id),
  display_name text not null
    check (char_length(display_name) between 1 and 30
           and display_name = btrim(display_name)
           and position('@' in display_name) = 0),
  role text not null check (role in ('setter', 'player')),
  created_at timestamptz not null default now()
);

create table public.qz_contests (
  id uuid primary key default gen_random_uuid(),
  setter_id uuid not null references public.qz_profiles (user_id),
  title text not null check (char_length(title) <= 100 and btrim(title) <> ''),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint qz_contests_length
    check (ends_at - starts_at between interval '6 minutes' and interval '24 hours')
);
create index qz_contests_setter_id_idx on public.qz_contests (setter_id);
create index qz_contests_created_at_idx on public.qz_contests (created_at desc);

-- 자료에는 근거 문장(곧 답)이 들어 있으므로 대회 테이블과 나눠 출제자만 읽게 한다.
create table public.qz_sources (
  contest_id uuid primary key references public.qz_contests (id),
  body text not null default '' check (char_length(body) <= 20000),
  updated_at timestamptz not null default now()
);

create table public.qz_questions (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.qz_contests (id),
  body text not null check (btrim(body) <> ''),
  choices text[] not null
    check (array_ndims(choices) = 1 and cardinality(choices) = 4 and array_position(choices, null) is null),
  correct_choice smallint not null check (correct_choice between 1 and 4),
  approved boolean not null default false,
  criterion text not null default '',
  evidence text not null default '',
  evidence_source text not null default '',
  origin text not null default 'manual' check (origin in ('manual', 'ai')),
  created_at timestamptz not null default now()
);
create index qz_questions_contest_id_idx on public.qz_questions (contest_id);

create table public.qz_attempts (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references public.qz_contests (id),
  player_id uuid not null references public.qz_profiles (user_id),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score int check (score >= 0),
  is_late boolean,
  leave_count int not null default 0 check (leave_count >= 0),
  constraint qz_attempts_once unique (contest_id, player_id),
  -- 제출 전에는 셋 다 NULL, 제출 뒤에는 셋 다 값이 있다.
  constraint qz_attempts_submit_state
    check ((submitted_at is null) = (score is null) and (submitted_at is null) = (is_late is null)),
  constraint qz_attempts_submit_after_start check (submitted_at >= started_at)
);
create index qz_attempts_player_id_idx on public.qz_attempts (player_id);

-- 응시마다 정해진 문항 순서와 선택지 순서
create table public.qz_attempt_items (
  attempt_id uuid not null references public.qz_attempts (id),
  position smallint not null check (position between 1 and 20),
  question_id uuid not null references public.qz_questions (id),
  choice_order smallint[] not null
    check (array_ndims(choice_order) = 1 and cardinality(choice_order) = 4
           and choice_order @> '{1,2,3,4}' and choice_order <@ '{1,2,3,4}'),
  primary key (attempt_id, position),
  unique (attempt_id, question_id)
);

create table public.qz_responses (
  attempt_id uuid not null references public.qz_attempts (id),
  question_id uuid not null references public.qz_questions (id),
  choice smallint not null check (choice between 1 and 4),
  primary key (attempt_id, question_id)
);

-- 보조 함수(정책에서 씀) ---------------------------------------------------
-- 정책이 다른 테이블을 확인할 때 RLS가 서로 맞물리지 않게 SECURITY DEFINER로 둔다.

create function qz_private.is_contest_setter(contest_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.qz_contests c
    where c.id = $1 and c.setter_id = (select auth.uid())
  );
$$;

create function qz_private.is_attempt_owner(attempt_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.qz_attempts a
    where a.id = $1 and a.player_id = (select auth.uid())
  );
$$;

revoke execute on function qz_private.is_contest_setter(uuid) from public, anon, authenticated;
revoke execute on function qz_private.is_attempt_owner(uuid) from public, anon, authenticated;
-- 정책은 요청한 사람의 권한으로 함수를 부르므로 authenticated에 실행 권한이 있어야 한다.
-- qz_private 스키마는 PostgREST에 노출하지 않으므로 REST로 직접 부를 수는 없다.
grant execute on function qz_private.is_contest_setter(uuid) to authenticated;
grant execute on function qz_private.is_attempt_owner(uuid) to authenticated;

-- 권한 ---------------------------------------------------------------------

alter table public.qz_profiles enable row level security;
alter table public.qz_contests enable row level security;
alter table public.qz_sources enable row level security;
alter table public.qz_questions enable row level security;
alter table public.qz_attempts enable row level security;
alter table public.qz_attempt_items enable row level security;
alter table public.qz_responses enable row level security;

revoke all on table
  public.qz_profiles, public.qz_contests, public.qz_sources, public.qz_questions,
  public.qz_attempts, public.qz_attempt_items, public.qz_responses
from public, anon, authenticated;

-- 시험 준비 스크립트(secret 키)용. 새 테이블에 service_role의 SELECT 등이 기본으로 없다(EVIDENCE.md 사례 3).
grant select, insert, update, delete on table
  public.qz_profiles, public.qz_contests, public.qz_sources, public.qz_questions,
  public.qz_attempts, public.qz_attempt_items, public.qz_responses
to service_role;

grant select on table public.qz_contests to anon, authenticated;
grant select on table
  public.qz_profiles, public.qz_sources, public.qz_questions,
  public.qz_attempts, public.qz_attempt_items, public.qz_responses
to authenticated;

-- 읽기 정책(DESIGN 5.2절 표). 쓰기 정책은 두지 않는다.

create policy qz_contests_select_all on public.qz_contests
  for select to anon, authenticated using (true);

create policy qz_profiles_select_own on public.qz_profiles
  for select to authenticated using (user_id = (select auth.uid()));

create policy qz_sources_select_setter on public.qz_sources
  for select to authenticated using (qz_private.is_contest_setter(contest_id));

create policy qz_questions_select_setter on public.qz_questions
  for select to authenticated using (qz_private.is_contest_setter(contest_id));

create policy qz_attempts_select_own_or_setter on public.qz_attempts
  for select to authenticated
  using (player_id = (select auth.uid()) or qz_private.is_contest_setter(contest_id));

create policy qz_attempt_items_select_own on public.qz_attempt_items
  for select to authenticated using (qz_private.is_attempt_owner(attempt_id));

create policy qz_responses_select_own on public.qz_responses
  for select to authenticated using (qz_private.is_attempt_owner(attempt_id));
