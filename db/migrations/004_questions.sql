-- 2026-12-13 01:55 KST
-- 작업 5: 자료, 문항, 승인(DESIGN 5.3절). 쓰기는 이 함수로만 한다. 시각 판정은 모두 DB의 now()로 한다.

-- 비교용으로 글을 다듬는다: 유니코드 NFC 정규화, 연속한 공백(줄바꿈, 탭 포함)을 공백 1개로, 앞뒤 공백 제거(PRD D3, D5).
create function qz_private.norm_ws(t text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(normalize(coalesce(t, ''), NFC), '\s+', ' ', 'g'));
$$;
revoke execute on function qz_private.norm_ws(text) from public, anon, authenticated;

-- 승인 조건 4가지(공고 2.5절 3번)를 본다. 문제가 없으면 NULL, 있으면 한국어 까닭을 돌려준다.
create function qz_private.approval_problem(q public.qz_questions, p_source text)
returns text
language plpgsql
stable
set search_path = ''
as $$
declare
  v_ev text := qz_private.norm_ws(q.evidence);
  v_src text := qz_private.norm_ws(p_source);
begin
  -- 1. 본문이나 선택지에 최상급 표현이 있으면 판단 기준이 있어야 한다.
  if (q.body || ' ' || array_to_string(q.choices, ' ')) ~ '(가장|최초|최고|제일|최대|최소)'
     and qz_private.norm_ws(q.criterion) = '' then
    return '최상급 표현(가장, 최초, 최고, 제일, 최대, 최소)이 있어 판단 기준이 필요합니다.';
  end if;
  -- 2. 근거 문장은 비어 있지 않고, 자료의 부분 문자열이어야 한다.
  if v_ev = '' then
    return '근거 문장이 비어 있습니다.';
  end if;
  if v_src = '' then
    return '자료가 비어 있습니다.';
  end if;
  if strpos(v_src, v_ev) = 0 then
    return '근거 문장이 자료에 없습니다.';
  end if;
  -- 3. 근거의 출처는 공백뿐이면 안 된다.
  if qz_private.norm_ws(q.evidence_source) = '' then
    return '근거의 출처가 비어 있습니다.';
  end if;
  -- 4. 선택지 4개는 비어 있지 않고, 대소문자를 무시하고 서로 달라야 한다.
  if exists (select 1 from unnest(q.choices) c where qz_private.norm_ws(c) = '')
     or (select count(distinct lower(qz_private.norm_ws(c))) from unnest(q.choices) c) < 4 then
    return '선택지가 비어 있거나 서로 같은 것이 있습니다.';
  end if;
  return null;
end;
$$;
revoke execute on function qz_private.approval_problem(public.qz_questions, text) from public, anon, authenticated;

-- 내 대회의 행을 잠그고, 시작 전인지 본다. 시각 판정과 쓰기가 같은 트랜잭션에서 일어나게 한다.
create function qz_private.lock_own_contest(p_contest_id uuid, p_what text)
returns public.qz_contests
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function qz_private.lock_own_contest(uuid, text) from public, anon, authenticated;

-- 자료를 저장한다. 근거 문장이 새 자료에 없게 된 승인 문항은 승인을 취소하고 그 개수를 돌려준다.
create function public.qz_save_source(p_contest_id uuid, p_body text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_save_source(uuid, text) from public, anon;
grant execute on function public.qz_save_source(uuid, text) to authenticated;

-- 문항을 저장한다. p_id가 NULL이면 새로 만들고, 있으면 고친다. 어느 쪽이든 초안(approved = false)이 된다.
-- 고칠 때 origin은 처음 만든 방식 그대로 두고 p_origin은 쓰지 않는다.
create function public.qz_save_question(
  p_contest_id uuid,
  p_id uuid,
  p_body text,
  p_choices text[],
  p_correct_choice smallint,
  p_criterion text,
  p_evidence text,
  p_evidence_source text,
  p_origin text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_save_question(uuid, uuid, text, text[], smallint, text, text, text, text) from public, anon;
grant execute on function public.qz_save_question(uuid, uuid, text, text[], smallint, text, text, text, text) to authenticated;

create function public.qz_delete_question(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_delete_question(uuid) from public, anon;
grant execute on function public.qz_delete_question(uuid) to authenticated;

-- 승인한다. 승인 조건 4가지를 모두 지켜야 한다. 승인 취소 함수는 두지 않는다(PRD D6).
create function public.qz_approve_question(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_approve_question(uuid) from public, anon;
grant execute on function public.qz_approve_question(uuid) to authenticated;
