-- 2026-12-13 15:47 KST
-- 작업 12 허점 시험에서 뚫린 승인 규칙 우회를 막는다(tests/evidence/20261213-1523-attacks-stage2.md, V1, V1c, V2a, V2b, V3a, V3d, V4b).
-- 저장하는 글자는 바꾸지 않는다. 비교할 때만 다듬는다.

-- 비교용으로 글을 다듬는다. 004에 더해, 화면에 보이지 않는 글자(폭 없는 공백, 접합자, 방향 제어, 한글 채움 문자 등)를 먼저 지운다.
-- 자료와 근거 문장(approval_problem, qz_save_source)이 모두 이 함수를 쓰므로 양쪽에 똑같이 적용된다.
create or replace function qz_private.norm_ws(t text)
returns text
language sql
immutable
set search_path = ''
as $$
  select btrim(regexp_replace(
    normalize(
      regexp_replace(coalesce(t, ''),
        '[­͏؜ᅟᅠ឴឵᠋-᠏​-‏‪-‮⁠-⁯ㅤ︀-️﻿ﾠ]',
        '', 'g'),
      NFC),
    '\s+', ' ', 'g'));
$$;
revoke execute on function qz_private.norm_ws(text) from public, anon, authenticated;

-- 승인 조건 4가지(공고 2.5절 3번). 004에서 바꾼 점:
-- 1. 최상급 검사를 다듬은 본문과 선택지에 한다(보이지 않는 글자로 낱말을 쪼개지 못하게).
-- 2. 근거 문장에 글자나 숫자가 하나도 없으면(마침표만 등) 막는다.
-- 4. 선택지 중복 비교에만 NFKC를 더 써서 전각과 반각을 같은 글자로 본다.
create or replace function qz_private.approval_problem(q public.qz_questions, p_source text)
returns text
language plpgsql
stable
set search_path = ''
as $$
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
$$;
revoke execute on function qz_private.approval_problem(public.qz_questions, text) from public, anon, authenticated;
