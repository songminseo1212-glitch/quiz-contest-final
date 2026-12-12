-- 2026-12-13 02:21 KST
-- 작업 7: 제출, 화면 이탈, 내 답안, 순위표, 응시 목록(DESIGN 5.3절, 5.4절). 쓰기는 이 함수로만 한다. 시각 판정은 모두 DB의 now()로 한다.
-- 정답 공개 시각은 대회 종료 시각 + 5분, 응시 제한 시간은 5분이다.

-- 답안을 낸다. 제한 시간이 지난 뒤에도 접수하되 지각으로 기록하고 0점으로 한다(공고 2.2절 5번).
-- p_answers는 [{"question_id": "…", "choice": 1}, …]이고 choice는 섞기 전 번호다. 하나라도 어긋나면 전체를 막는다.
create function public.qz_submit(p_attempt_id uuid, p_answers jsonb)
returns table (score int, is_late boolean)
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_submit(uuid, jsonb) from public, anon;
grant execute on function public.qz_submit(uuid, jsonb) to authenticated;

-- 응시 화면을 벗어난 횟수를 1 늘리고 새 값을 돌려준다. 본인의 제출 전 응시만 센다. 한 문장으로 세므로 동시에 와도 빠지지 않는다.
create function public.qz_record_leave(p_attempt_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_record_leave(uuid) from public, anon;
grant execute on function public.qz_record_leave(uuid) to authenticated;

-- 내 답안. 제출한 본인 응시만 돌려주고, 제출 전이면 빈 결과다. 정답은 정답 공개 시각(종료 + 5분)이 지난 뒤에만 준다.
create function public.qz_my_result(p_contest_id uuid)
returns table (
  score int,
  is_late boolean,
  elapsed int,
  revealed boolean,
  "position" smallint,
  body text,
  my_choice_text text,
  correct_choice_text text
)
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_my_result(uuid) from public, anon;
grant execute on function public.qz_my_result(uuid) to authenticated;

-- 순위표. 제한 시간 안에 낸 응시만 넣는다(지각과 미제출은 뺀다). 점수와 걸린 시간(초, 버림)이 모두 같으면 같은 순위이고 다음은 건너뛴다.
-- 이메일과 user_id는 돌려주지 않는다.
create function public.qz_leaderboard(p_contest_id uuid)
returns table (rank int, display_name text, score int, elapsed int)
language sql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_leaderboard(uuid) from public;
grant execute on function public.qz_leaderboard(uuid) to anon, authenticated;

-- 응시 목록. 그 대회의 출제자만 본다. 답안(qz_responses)은 주지 않는다.
create function public.qz_attempt_list(p_contest_id uuid)
returns table (
  display_name text,
  started_at timestamptz,
  submitted_at timestamptz,
  score int,
  is_late boolean,
  leave_count int
)
language plpgsql
stable
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_attempt_list(uuid) from public, anon;
grant execute on function public.qz_attempt_list(uuid) to authenticated;
