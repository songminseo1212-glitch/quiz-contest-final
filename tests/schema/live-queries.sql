-- 2026-12-13 20:46 KST
-- 실제 Supabase DB에 보낸 읽기 전용 조회(select만). db/schema.sql 이 실제 DB와 같은지 비교할 때 썼다.
-- 각 조회의 결과(md5와 개수)는 tests/evidence/ 의 schema.sql 증거 파일에 옮겨 적었다.
-- 비교 상대: python tests/schema/verify-schema.py lines (조회 1), defs (조회 2)

-- 조회 1. 이름, 열 종류, 제약 종류, 인덱스, RLS, 정책, 함수 속성, 함수 본문 md5, 함수와 테이블 권한, 스키마 권한
with t as (select c.oid, c.relname, c.relacl, c.relowner, c.relrowsecurity from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r' and c.relname like 'qz\_%'),
f as (select p.oid, n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' as sig, p.prosecdef, p.provolatile::text as vol, l.lanname, p.prosrc, p.proacl, p.proowner from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_language l on l.oid=p.prolang where n.nspname='qz_private' or (n.nspname='public' and p.proname like 'qz\_%')),
lines as (
select 'SCHEMA '||nspname as l from pg_namespace where nspname='qz_private'
union select 'TABLE public.'||relname from t
union select 'COL public.'||t.relname||'.'||a.attname||' '||format_type(a.atttypid,a.atttypmod)||' '||case when a.attnotnull then 1 else 0 end from t join pg_attribute a on a.attrelid=t.oid where a.attnum>0 and not a.attisdropped
union select 'CON public.'||t.relname||'.'||k.conname||' '||k.contype::text from t join pg_constraint k on k.conrelid=t.oid where k.contype in ('p','u','c','f')
union select 'IDX public.'||ic.relname||' '||t.relname from t join pg_index i on i.indrelid=t.oid join pg_class ic on ic.oid=i.indexrelid where not exists (select 1 from pg_constraint k where k.conindid=i.indexrelid)
union select 'RLS public.'||relname||' 1' from t where relrowsecurity
union select 'POL public.'||t.relname||'.'||p.polname||' '||p.polcmd::text||' '||(select string_agg(case when r=0 then 'public' else (select rolname from pg_roles where oid=r)::text end, ',' order by case when r=0 then 'public' else (select rolname from pg_roles where oid=r)::text end collate "C") from unnest(p.polroles) r) from t join pg_policy p on p.polrelid=t.oid
union select 'FN '||sig||' '||case when prosecdef then 1 else 0 end||' '||vol||' '||lanname from f
union select 'BODY '||sig||' '||md5(prosrc) from f
union select 'FNACL '||sig||' '||coalesce((select string_agg(case when a.grantee=0 then 'public' else (select rolname from pg_roles where oid=a.grantee)::text end, ',' order by case when a.grantee=0 then 'public' else (select rolname from pg_roles where oid=a.grantee)::text end collate "C") from aclexplode(coalesce(f.proacl, acldefault('f', f.proowner))) a where a.grantee<>f.proowner),'-') from f
union select 'TACL public.'||x.relname||' '||x.gr||' '||case when x.cnt=8 then 'ALL' else x.privs end from (select t.relname, case when a.grantee=0 then 'public' else (select rolname from pg_roles where oid=a.grantee)::text end gr, count(*) cnt, string_agg(a.privilege_type, ',' order by a.privilege_type collate "C") privs from t, aclexplode(coalesce(t.relacl, acldefault('r', t.relowner))) a where a.grantee<>t.relowner group by 1,2) x
union select 'SACL qz_private '||coalesce((select string_agg(case when a.grantee=0 then 'public' else (select rolname from pg_roles where oid=a.grantee)::text end, ',') from pg_namespace n, aclexplode(n.nspacl) a where n.nspname='qz_private' and a.grantee<>n.nspowner),'-')
)
select md5(string_agg(l, E'\n' order by l collate "C")) as md5, count(*) as n from lines;

-- 조회 2. 제약, 인덱스, 정책 조건식, 열 기본값의 정의 문장
with t as (select c.oid, c.relname from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r' and c.relname like 'qz\_%'),
lines as (
select 'CONDEF '||t.relname||'.'||k.conname||' '||pg_get_constraintdef(k.oid) as l from t join pg_constraint k on k.conrelid=t.oid where k.contype in ('p','u','c','f')
union select 'IDXDEF '||pg_get_indexdef(i.indexrelid) from t join pg_index i on i.indrelid=t.oid where not exists (select 1 from pg_constraint k where k.conindid=i.indexrelid)
union select 'POLDEF '||t.relname||'.'||p.polname||' '||pg_get_expr(p.polqual,p.polrelid) from t join pg_policy p on p.polrelid=t.oid
union select 'COLDEF '||t.relname||'.'||a.attname||' '||pg_get_expr(d.adbin,d.adrelid) from t join pg_attribute a on a.attrelid=t.oid join pg_attrdef d on d.adrelid=a.attrelid and d.adnum=a.attnum where a.attnum>0 and not a.attisdropped
)
select md5(string_agg(l, E'\n' order by l collate "C")) as md5, count(*) as n from lines;

-- 조회 3. qz_private.norm_ws 의 보이지 않는 문자 모음: 실제 DB 함수(문자 그대로)와 schema.sql 의 \uXXXX 형태를
--         모든 코드 포인트(서로게이트 제외)에 대어 같은 결과가 나오는지. @U 는 백슬래시 u 로 바꿔 쓰려는 표시다.
with pat as (select replace('[@U00AD@U034F@U061C@U115F@U1160@U17B4@U17B5@U180B-@U180F@U200B-@U200F@U202A-@U202E@U2060-@U206F@U3164@UFE00-@UFE0F@UFEFF@UFFA0]', '@U', chr(92)||'u') as p),
cps as (select g, 'a'||chr(g)||' b' as s from generate_series(1, 1114111) g where g not between 55296 and 57343)
select (select p from pat) as pattern_used, md5((select p from pat)) as pattern_md5, count(*) as code_points_tested,
       count(*) filter (where qz_private.norm_ws(s) is distinct from btrim(regexp_replace(normalize(regexp_replace(coalesce(s,''), (select p from pat), '', 'g'), NFC), chr(92)||'s+', ' ', 'g'))) as differ,
       count(*) filter (where qz_private.norm_ws(s) = 'a b') as removed_by_live,
       count(*) filter (where btrim(regexp_replace(normalize(regexp_replace(coalesce(s,''), (select p from pat), '', 'g'), NFC), chr(92)||'s+', ' ', 'g')) = 'a b') as removed_by_escaped
from cps;
