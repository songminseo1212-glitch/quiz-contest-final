-- 2026-12-13 02:11 KST
-- 작업 6: 응시 시작과 응시 문항 읽기(DESIGN 5.3절, 5.4절). 쓰기는 이 함수로만 한다. 시각 판정은 모두 DB의 now()로 한다.
-- 제출, 점수, 순위표, 화면 이탈은 작업 7에서 더한다.

-- 응시를 시작한다. 응시 행과, 승인한 문항의 섞인 순서(문항 순서와 문항마다 선택지 순서)를 함께 만든다.
create function public.qz_start_attempt(p_contest_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_start_attempt(uuid) from public, anon;
grant execute on function public.qz_start_attempt(uuid) to authenticated;

-- 본인 응시의 문항을 저장된 순서로 돌려준다. 정답은 없다. 본인 응시가 아니면 빈 결과다.
-- 제한 시간이나 대회 종료 뒤에도 읽을 수 있다(제출 전이면 제출은 지각으로 처리한다, 작업 7).
create function public.qz_attempt_questions(p_attempt_id uuid)
returns table (
  "position" smallint,
  question_id uuid,
  body text,
  choices jsonb,
  started_at timestamptz,
  deadline timestamptz,
  submitted boolean,
  leave_count int,
  db_now timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_attempt_questions(uuid) from public, anon;
grant execute on function public.qz_attempt_questions(uuid) to authenticated;

-- 대회 화면의 모두에게 보이는 정보와, 로그인했으면 내 응시 상태를 돌려준다.
-- my_state: 로그인하지 않았으면 NULL, 응시한 적이 없으면 'none', 제출 전이면 'in_progress', 제출했으면 'submitted'.
create function public.qz_contest_summary(p_contest_id uuid)
returns table (
  title text,
  starts_at timestamptz,
  ends_at timestamptz,
  approved_count int,
  db_now timestamptz,
  my_attempt_id uuid,
  my_state text
)
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_contest_summary(uuid) from public;
grant execute on function public.qz_contest_summary(uuid) to anon, authenticated;
