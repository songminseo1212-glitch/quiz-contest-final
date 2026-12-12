> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 로컬 개최 칸은 시험출제자A(qz-test-setter-a)로 로그인한 로컬 개발 서버(http://localhost:3000)에서 시험함. 로그인 비밀번호는 사용자가 직접 넣음.
> 예외: 아래에서 `...`로 표시한 두 곳(1번의 select 문 뒤쪽, 3번의 남은 행)은 줄여 적었음. 줄이지 않은 결과는 위의 대화에서 execute_sql이 돌려준 원문과 같은 내용이며, 이 파일에는 줄인 글만 있음.
> 로컬 개발 서버는 한국 시간대 컴퓨터에서 돌아 서버 UTC 환경의 증거가 아님. 배포 앱(Vercel, UTC)의 한국 시각 저장 확인은 아직 하지 않음.
```
5c08ebf fix: 첫 화면 목록이 1000개에서 잘리지 않게 쪽을 이어 읽어 전부 모음 (공고 2.6.1항 12/04 보완, 작업 4)
## 1. 로컬 개최 칸 (고친 뒤 판, 화면의 result 원문)
- 시작 2026-12-12T09:00, 종료 2026-12-12T10:00(과거) → status "막힘: 시작 시각은 지금 이후여야 합니다." (넣은 제목과 시각은 양식에 남음)
- 시작 2026-12-20T09:00, 종료 2026-12-20T09:05(5분) → status "막힘: 대회 길이는 6분 이상 24시간 이하여야 합니다."
- 제목, 시작, 종료 모두 빈 칸 → status "막힘: 시작 시각과 종료 시각을 올바르게 넣어 주세요."
- 시작 2026-12-13T01:35(저장을 누른 지금 이 분), 종료 02:05 → 저장됨, /contests/c69ab4f1-7beb-4817-8073-80658b31375b로 이동(작업 5 전이라 HTTP 404)
- 시작 2026-12-20T09:00, 종료 10:00 → 저장됨, 목록에 "시작 전, 2026-12-20 09:00 ~ 2026-12-20 10:00"
$ execute_sql: select title, starts_at, ends_at, (starts_at at time zone 'Asia/Seoul') as starts_kst, ... where title like '[시험]%' order by created_at
[{"title":"[시험] 지금 이 분","starts_at":"2026-12-12 16:35:00+00","ends_at":"2026-12-12 17:05:00+00","starts_kst":"2026-12-13 01:35:00","ends_kst":"2026-12-13 02:05:00","created_at":"2026-12-12 16:35:38.297919+00"},{"title":"[시험] 한국 시각 확인 로컬","starts_at":"2026-12-20 00:00:00+00","ends_at":"2026-12-20 01:00:00+00","starts_kst":"2026-12-20 09:00:00","ends_kst":"2026-12-20 10:00:00","created_at":"2026-12-12 16:35:52.845886+00"}]

## 2. 배포 앱 첫 화면 목록 (로그아웃 상태, https://quiz-contest-final-eight.vercel.app/, 시험 대회 1013개가 DB에 있을 때)
$ javascript_tool: build-sha, submitter, contest-link 개수, 서로 다른 주소 개수, 상태별 개수, 단추 글, result 개수, 끝난 줄, 진행 중 줄
{"buildSha":"5c08ebf","submitter":"1947 송민서","links":1013,"uniqueHrefs":1013,"states":{"시작 전":1011,"끝남":1,"진행 중":1},"buttons":["로그인","깃허브로 로그인"],"results":1,"endedRow":"[시험] 끝난 대회\n끝남, 2026-12-12 23:36 ~ 2026-12-13 00:36","nowRow":"[시험] 지금 이 분\n진행 중, 2026-12-13 01:35 ~ 2026-12-13 02:05"}

## 3. 시험 대회 정리 (Supabase MCP execute_sql)
- 첫 삭제 요청(제목 조건만 있는 DELETE)은 사용자가 거절함. 실행되지 않았고 다른 방법으로 우회하지 않음.
- 사용자가 SQL 전문, 지우는 행, 이유를 요구하고 「시험 계정이 만든 행만, WHERE 조건 있음, DROP 없음」을 확인하라고 함. 읽기 전용 SELECT로 확인:
[{"total_contests":1013,"title_matches":1010,"title_and_test_account":1010,"title_but_not_test_account":0,"other_rows_kept":3,"child_sources":0,"child_questions":0,"child_attempts":0}]
- 그 뒤 시험 계정 조건을 더해 다시 요청했고 실행됨:
with d as (delete from public.qz_contests where title like '[시험] 개수 확인 %' and setter_id in (select id from auth.users where email like '%@example.test') returning 1) select count(*) as deleted from d;
[{"deleted":1010}]
- 지운 뒤 남은 행:
[{"title":"[시험] 지금 이 분",...},{"title":"[시험] 한국 시각 확인 로컬",...},{"title":"[시험] 끝난 대회",...}]
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
