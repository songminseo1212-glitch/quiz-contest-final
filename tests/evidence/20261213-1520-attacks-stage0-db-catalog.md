<!-- 2026-12-13 15:20 KST -->
<!-- 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임 -->

# 허점 시험 단계 0: DB 카탈로그 조회(Supabase MCP `execute_sql`, 읽기 전용)

- 아래 세 조회는 이 세션(작업 12 허점 시험)의 Supabase MCP 호출이다. 고치기 전 상태임은 대화 기록의 세션 이름과 시각으로 보인다.
- 조회 1은 2026-12-13 15:0x(HEAD 6a71d42, 배포판 6a71d42)에, 조회 2와 3은 15:1x(HEAD 6a71d42, 스크립트 커밋 3d70b2c 전)에 실행했다. 앱 코드와 DB는 그사이 바뀌지 않았다.
- 출력은 MCP가 돌려준 JSON을 그대로 붙였다. 감싸는 안내 문구(`untrusted-data` 경계)만 뺐다.

## 조회 1. public, qz_private 함수의 실행 권한

```sql
select n.nspname as schema, p.proname as name, p.prosecdef as secdef, coalesce(p.proacl::text,'NULL(PUBLIC 실행)') as acl,
 has_function_privilege('anon', p.oid, 'execute') as anon_exec,
 has_function_privilege('authenticated', p.oid, 'execute') as auth_exec
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public','qz_private')
order by 1,2;
```

```json
[{"schema":"public","name":"qz_approve_question","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_attempt_list","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_attempt_questions","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_choose_role","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_contest_summary","secdef":true,"acl":"{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}","anon_exec":true,"auth_exec":true},{"schema":"public","name":"qz_create_contest","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_delete_question","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_leaderboard","secdef":true,"acl":"{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}","anon_exec":true,"auth_exec":true},{"schema":"public","name":"qz_my_result","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_record_leave","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_save_question","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_save_source","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_start_attempt","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_submit","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"public","name":"qz_update_contest","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"qz_private","name":"approval_problem","secdef":false,"acl":"{postgres=X/postgres}","anon_exec":false,"auth_exec":false},{"schema":"qz_private","name":"contest_problem","secdef":true,"acl":"{postgres=X/postgres}","anon_exec":false,"auth_exec":false},{"schema":"qz_private","name":"is_attempt_owner","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"qz_private","name":"is_contest_setter","secdef":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"schema":"qz_private","name":"lock_own_contest","secdef":true,"acl":"{postgres=X/postgres}","anon_exec":false,"auth_exec":false},{"schema":"qz_private","name":"norm_ws","secdef":false,"acl":"{postgres=X/postgres}","anon_exec":false,"auth_exec":false}]
```

같은 때 실행한 조회(실시간 배포 목록의 `qz_` 테이블, `pg_graphql` 등 확장, public 뷰, RLS가 꺼진 public 테이블)의 결과는 `[]`였다.

```sql
select 'publication' as kind, pubname || ':' || schemaname || '.' || tablename as item from pg_publication_tables where tablename like 'qz_%'
union all
select 'extension', extname from pg_extension where extname in ('pg_graphql','pg_net','http')
union all
select 'public_view', table_name from information_schema.views where table_schema='public'
union all
select 'public_table_rls_off', c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity;
```

```json
[]
```

## 조회 2. 시험 계정이 있는지(비밀번호는 조회하지 않음)

```sql
select u.email, p.display_name, p.role, (u.email_confirmed_at is not null) as confirmed
from auth.users u left join public.qz_profiles p on p.user_id = u.id
where u.email like '%@example.test' order by u.email;
```

```json
[{"email":"qz-test-norole@example.test","display_name":null,"role":null,"confirmed":true},{"email":"qz-test-player-a@example.test","display_name":"시험응시자A","role":"player","confirmed":true},{"email":"qz-test-player-b@example.test","display_name":"시험응시자B","role":"player","confirmed":true},{"email":"qz-test-player-c@example.test","display_name":"시험응시자C","role":"player","confirmed":true},{"email":"qz-test-setter-a@example.test","display_name":"시험출제자A","role":"setter","confirmed":true},{"email":"qz-test-setter-b@example.test","display_name":"시험출제자B","role":"setter","confirmed":true}]
```

## 조회 3. 함수의 SECURITY DEFINER와 search_path 고정

```sql
select n.nspname as schema, p.proname as name, p.prosecdef as secdef, p.proconfig as config
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname in ('public','qz_private') order by p.prosecdef desc, 1, 2;
```

```json
[{"schema":"public","name":"qz_approve_question","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_attempt_list","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_attempt_questions","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_choose_role","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_contest_summary","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_create_contest","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_delete_question","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_leaderboard","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_my_result","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_record_leave","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_save_question","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_save_source","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_start_attempt","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_submit","secdef":true,"config":["search_path=\"\""]},{"schema":"public","name":"qz_update_contest","secdef":true,"config":["search_path=\"\""]},{"schema":"qz_private","name":"contest_problem","secdef":true,"config":["search_path=\"\""]},{"schema":"qz_private","name":"is_attempt_owner","secdef":true,"config":["search_path=\"\""]},{"schema":"qz_private","name":"is_contest_setter","secdef":true,"config":["search_path=\"\""]},{"schema":"qz_private","name":"lock_own_contest","secdef":true,"config":["search_path=\"\""]},{"schema":"qz_private","name":"approval_problem","secdef":false,"config":["search_path=\"\""]},{"schema":"qz_private","name":"norm_ws","secdef":false,"config":["search_path=\"\""]}]
```
