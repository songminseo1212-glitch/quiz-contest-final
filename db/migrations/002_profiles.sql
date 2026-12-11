-- 2026-12-12 00:58 KST
-- 작업 3: 역할 고르기. 본인 프로필 행이 없을 때만 한 번 넣는다(공고 2.1절, DESIGN 5.3절).

create function public.qz_choose_role(p_display_name text, p_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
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
$$;

revoke execute on function public.qz_choose_role(text, text) from public, anon;
grant execute on function public.qz_choose_role(text, text) to authenticated;
