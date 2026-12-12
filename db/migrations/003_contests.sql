-- 2026-12-13 01:12 KST
-- 작업 4: 대회 개최와 수정(DESIGN 5.3절). 쓰기는 이 함수로만 한다. 시각 판정은 모두 DB의 now()로 한다.

-- 제목과 시각이 규칙에 맞는지 본다. 문제가 없으면 NULL, 있으면 한국어 까닭을 돌려준다.
create function qz_private.contest_problem(p_title text, p_starts_at timestamptz, p_ends_at timestamptz)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_title is null or char_length(btrim(p_title)) not between 1 and 100 then
    return '제목은 1자 이상 100자 이하여야 합니다.';
  end if;
  if p_starts_at is null or p_ends_at is null then
    return '시작 시각과 종료 시각을 넣어 주세요.';
  end if;
  -- datetime-local은 분까지만 넣으므로 지금 이 분의 시작부터 받는다(DESIGN 6장).
  if p_starts_at < date_trunc('minute', now()) then
    return '시작 시각은 지금 이후여야 합니다.';
  end if;
  if p_ends_at - p_starts_at < interval '6 minutes' or p_ends_at - p_starts_at > interval '24 hours' then
    return '대회 길이는 6분 이상 24시간 이하여야 합니다.';
  end if;
  return null;
end;
$$;
revoke execute on function qz_private.contest_problem(text, timestamptz, timestamptz) from public, anon, authenticated;

create function public.qz_create_contest(p_title text, p_starts_at timestamptz, p_ends_at timestamptz)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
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
$$;
revoke execute on function public.qz_create_contest(text, timestamptz, timestamptz) from public, anon;
grant execute on function public.qz_create_contest(text, timestamptz, timestamptz) to authenticated;

create function public.qz_update_contest(p_id uuid, p_title text, p_starts_at timestamptz, p_ends_at timestamptz)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_contest public.qz_contests;
  v_problem text;
begin
  if v_uid is null then
    raise exception 'QZ_BLOCKED:로그인이 필요합니다.';
  end if;
  -- 시작 시각 판정과 고치기가 같은 트랜잭션에서 일어나도록 행을 잠근다.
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
$$;
revoke execute on function public.qz_update_contest(uuid, text, timestamptz, timestamptz) from public, anon;
grant execute on function public.qz_update_contest(uuid, text, timestamptz, timestamptz) to authenticated;
