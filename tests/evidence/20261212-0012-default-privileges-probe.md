> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

작업 2 시작 전, 001_tables.sql을 쓰기 전에 이 프로젝트의 기본 권한을 확인함. DB에 남은 것은 없음(호출 3).

```
46b2553 chore: 고치기 전 상태 기록 (사례 2 클로드 보고 캡처 2장)
Supabase MCP execute_sql 호출 3번(세션 「DB 테이블, 권한, RLS 구현」, 2026-12-12 00:10 무렵 KST). 앞의 두 번은 마지막에 예외를 일으켜 만든 것을 모두 되돌렸다.

--- 호출 1: 새 테이블과 새 함수의 기본 권한, IN SCHEMA public 회수의 효과
do $$
declare t text; f1 text; f2 text;
begin
  create table public.qz_probe_tmp (id int);
  select relacl::text into t from pg_class where oid = 'public.qz_probe_tmp'::regclass;
  create function public.qz_probe_f1() returns int language sql as 'select 1';
  select coalesce(proacl::text, 'NULL(기본값: PUBLIC 실행 가능)') into f1 from pg_proc where proname = 'qz_probe_f1';
  alter default privileges in schema public revoke execute on functions from public;
  create function public.qz_probe_f2() returns int language sql as 'select 1';
  select coalesce(proacl::text, 'NULL') into f2 from pg_proc where proname = 'qz_probe_f2';
  raise exception E'PROBE(모두 되돌림)\n새 테이블 relacl=%\n새 함수 proacl=%\nIN SCHEMA public revoke 뒤 새 함수 proacl=%', t, f1, f2;
end $$;
응답:
{"error":{"name":"HttpException","message":"Failed to run sql query: ERROR:  P0001: PROBE(모두 되돌림)\n새 테이블 relacl={postgres=arwdDxtm/postgres,anon=Dxtm/postgres,authenticated=Dxtm/postgres,service_role=Dxtm/postgres}\n새 함수 proacl=NULL(기본값: PUBLIC 실행 가능)\nIN SCHEMA public revoke 뒤 새 함수 proacl=NULL\nCONTEXT:  PL/pgSQL function inline_code_block line 11 at RAISE\n"}}

--- 호출 2: 스키마를 지정하지 않은 FOR ROLE postgres 회수의 효과
do $$
declare f3 text; x_anon boolean; x_auth boolean;
begin
  alter default privileges for role postgres revoke execute on functions from public;
  create function public.qz_probe_f3() returns int language sql as 'select 1';
  select coalesce(proacl::text, 'NULL') into f3 from pg_proc where proname = 'qz_probe_f3';
  x_anon := has_function_privilege('anon', 'public.qz_probe_f3()', 'execute');
  x_auth := has_function_privilege('authenticated', 'public.qz_probe_f3()', 'execute');
  raise exception E'PROBE(모두 되돌림)\nFOR ROLE postgres(스키마 지정 없음) revoke 뒤 새 함수 proacl=%\nanon 실행=% authenticated 실행=%', f3, x_anon, x_auth;
end $$;
응답:
{"error":{"name":"HttpException","message":"Failed to run sql query: ERROR:  P0001: PROBE(모두 되돌림)\nFOR ROLE postgres(스키마 지정 없음) revoke 뒤 새 함수 proacl={postgres=X/postgres}\nanon 실행=f authenticated 실행=f\nCONTEXT:  PL/pgSQL function inline_code_block line 9 at RAISE\n"}}

--- 호출 3: 되돌려졌는지 확인
select (select count(*) from pg_class where relname like 'qz_probe%') as probe_tables, (select count(*) from pg_proc where proname like 'qz_probe%') as probe_funcs, (select count(*) from pg_default_acl where defaclnamespace = 0) as global_default_acl_rows;
응답:
[{"probe_tables":0,"probe_funcs":0,"global_default_acl_rows":0}]
```
