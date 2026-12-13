<!-- 2026-12-11 19:47 KST -->

# 증거 대장

보고서 3.3절 5번에 쓸 증거를 단계마다 한 줄씩 쌓는다. 원문은 `tests/evidence/`, 캡처는 `tests/evidence/captures/`에 둔다. 실제로 일어난 일만 적는다.

| 날짜와 시각(KST) | 커밋 | 세션 이름 | 원문 파일 | 캡처 파일 | 확인한 것 |
|---|---|---|---|---|---|
| 2026-12-11 19:48 | 9a60c41 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261211-1948-deploy-footer.md` | `20261211-1948-deploy-footer.png` | 작업 1: sha, redact 단위 시험 11개 통과. 배포 앱 첫 화면(로그아웃)의 build-sha가 커밋 앞 7자리와 같고 submitter가 「1947 송민서」 |
| 2026-12-11 19:51 | 22e7589(고치기 전), 78c4d38(중간) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261211-1948-deploy-footer.md`(뒤쪽 세 덩어리) | 없음 | 절차 F 사례: 클로드가 쓴 PLAN의 비밀 값 검색(절차 E 4번)이 「출력이 없어야 함」인데, PLAN 작업 1의 redact 시험 가짜 값과 DESIGN 289줄 설명 글에 걸림. 패턴을 실제 키 모양으로 좁힌 뒤 저장소와 기록 전체 0건 |
| 2026-12-11 23:58 | e605e5b(고치기 전), 22e7589(가리기 없이 넣은 커밋) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261211-2358-redact-skip-before.md` | 없음 | 절차 F 사례 2: 증거 파일 25~28줄이 가리기 스크립트를 거치지 않았음 |
| 2026-12-12 00:00 | aca0e3e(고치기 전), 고친 커밋은 이 줄을 더한 커밋 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261212-0000-redact-skip-after.md` | `20261212-0005-사례2-클로드보고-1.png`, `20261212-0005-사례2-클로드보고-2.png` | 사례 2 고친 뒤: 증거 파일을 가리기 스크립트로 다시 저장, `tests/evidence.test.ts` 포함 시험 14개 통과, 비밀 값 검색 0건 |
| 2026-12-12 00:12 | 46b2553(확인한 판) | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0012-default-privileges-probe.md` | `20261212-0012-사례3-기본권한-확인-1.png`, `20261212-0012-사례3-기본권한-확인-2.png` | 사례 3: 작업 2 전에 Supabase MCP로 기본 권한을 확인함. 새 테이블에 anon, authenticated, service_role 모두 SELECT 등이 없고, `IN SCHEMA` 기본 권한 회수는 함수의 PUBLIC 실행 권한에 효과가 없음 |
| 2026-12-12 00:14 | 5dfe3ad | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0014-rls-before.md` | 없음 | 작업 2 2단계: 테이블이 없을 때 `tests/db/rls.test.ts` 17개 중 11개 실패 |
| 2026-12-12 00:18 | a048831 | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0018-rls.md` | `20261212-0015-필수-MCP-설정변경-apply_migration.png`, `20261212-0016-필수-MCP-RLS-권한확인-1.png`, `20261212-0016-필수-MCP-RLS-권한확인-2.png`, `20261212-0019-보조함수-실행권한-확인-1.png`, `20261212-0019-보조함수-실행권한-확인-2.png` | 작업 2: `001_tables.sql` 적용 뒤 Supabase MCP로 7개 테이블 RLS 켜짐, 권한, 정책, 보조 함수 권한 조회. 시험 계정 6개, rls 시험 24개 통과, 전체 41개 통과. 보조 함수 실행 권한을 빼면 정책이 42501로 실패함(되돌림) |
| 2026-12-12 00:48 | e619950 | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0048-rest-direct.md` | 없음 | REST 직접 요청(고치지 않음): 외부인은 `qz_questions`, `qz_profiles` 모두 401과 42501. 시험응시자A는 `qz_questions` 200 `[]`(그때 0행이라 행 숨김은 이 요청으로 확인하지 않음), `qz_profiles` 200, 본인 행 1개만(이때 5행) |
| 2026-12-12 00:54 | cececaf | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0054-redact-quote-before.md` | 없음 | 사례 4 고치기 전: Authorization 헤더 값을 가리면 닫는 따옴표가 사라짐(따옴표 4개 → 3개) |
| 2026-12-12 00:55 | 2d6bded | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0055-redact-quote-after.md` | 없음 | 사례 4 고친 뒤: 따옴표 4개 그대로, redact와 증거 시험 26개 통과 |
| 2026-12-12 00:57 | d33f543 | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0057-profiles-before.md` | 없음 | 작업 3 2단계: `qz_choose_role`과 `lib/result.ts`가 없을 때 시험 4개 실패, result 시험 파일은 불러오기 실패 |
| 2026-12-12 00:58 | 3b3fb85 | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0058-profiles.md` | 없음 | 작업 3: `002_profiles.sql` 적용 뒤 `qz_choose_role`은 SECURITY DEFINER, anon 실행 불가, authenticated 실행 가능. 시험 8개 통과(역할 한 번만, 잘못된 역할과 이름 막힘, 동시 요청은 1개만 남음) |
| 2026-12-12 01:02 | f6486c5 | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0102-login-local.md` | `20261212-0103-login-local.png` | 작업 3 로컬(Playwright MCP): 로그아웃 첫 화면의 로그인 표지 4개와 `result`, 틀린 비밀번호의 「막힘」, `login-github`가 github.com 로그인으로 이어짐, 로그인 없이 `/onboarding`은 `/login`으로, 코드 없는 콜백은 「막힘」. 맞는 비밀번호 로그인, `logout`, 역할 고르기 화면은 확인하지 않음 |
| 2026-12-12 01:04 | 3ab1883(배포된 판) | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0104-deploy-login.md` | 없음 | 작업 3 배포 앱: `build-sha` 3ab1883, 로그아웃 첫 화면의 로그인 표지 4개와 `result`, `login-github`가 github.com 로그인으로 이어지고 돌아올 주소가 배포 주소의 `/auth/callback`. 인증 뒤 돌아오는지와 채점용 계정 로그인은 확인하지 않음 |
| 2026-12-12 01:15 | 5f00388 | DB 테이블, 권한, RLS 구현 | `tests/evidence/20261212-0115-grader-accounts.md` | 없음 | 작업 3 6단계: 사용자가 `seed-accounts.mjs`를 실행한 뒤 Supabase MCP로 조회함. 채점용 계정 5개 모두 확인됨, 표시 이름과 역할이 공고 4.2절 1번 표와 같음(setter 2, player 3). 배포 앱 로그인과 로그아웃은 사용자가 확인함(클로드는 확인하지 않음) |
| 2026-12-13 01:13 | cb35b99 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0113-onboarding-local.md` | `20261213-0107-역할고르기-로컬.png` | 작업 3 마무리: 사용자가 로컬에서 무역할 계정으로 로그인해 역할 고르기 화면을 띄움. 클로드는 그 화면을 읽음: 표시 이름 칸, 출제자와 응시자 라디오(둘 다 선택 안 됨), 「한 번 고르면 바꿀 수 없습니다.」 안내, 「역할 정하기」, `result` 1개, `logout`, `build-sha`, `submitter`. 역할은 고르지 않음. 캡처는 사용자가 찍어 넣음(파일 수정 시각 01:31, 파일 이름의 0107은 사용자가 붙임). 캡처에 보이는 것: 주소 칸, 「역할을 고르기 전」, `로그아웃`, 표시 이름 빈 칸, 라디오 2개 선택 안 됨, 안내 문구, 「역할 정하기」, 아래쪽 `local`과 제출자. 토큰, 쿠키, 비밀번호는 보이지 않음. 처음 찾았을 때(01:08 무렵)는 폴더에 없었고 사용자가 뒤에 넣음 |
| 2026-12-13 01:12 | df7b29a(시험만, 구현 전) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0110-contests-before.md` | 없음 | 작업 4 2단계: 구현 전에 `tests/db/contests.test.ts`와 `tests/unit/kst.test.ts`를 돌림. 시험 20개 중 19개 실패(함수 없음), `kst` 시험 파일은 불러오기 실패 |
| 2026-12-13 01:13 | cb35b99 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0112-contests.md` | 없음 | 작업 4: `003_contests.sql`을 Supabase MCP로 적용(`qz_003_contests`) 뒤 새 함수 2개는 SECURITY DEFINER, anon 실행 불가, authenticated만 실행 가능, 보조 함수는 아무도 실행 불가. 전체 시험 9개 파일 109개 통과. 출제자 계정으로 화면에서 개최하는 것은 아직 확인하지 않음 |
| 2026-12-13 01:36 | 8821050(고치기 전 판) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0136-contest-list-limit-before.md` | 없음 | 사례 6 고치기 전: DB에 대회 1013개가 있을 때 로컬 첫 화면의 `contest-link`가 1000개뿐 |
| 2026-12-13 01:41 | 5c08ebf | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0137-contest-list-limit-after.md`, `tests/evidence/20261213-0141-contests-screen.md` | 없음 | 사례 6 고친 뒤: 로컬 첫 화면 `contest-link` 1013개(주소 1013개 모두 다름), 시작 전 1011, 진행 중 1, 끝남 1, 「더 보기」나 쪽 나누기 단추 없음, 전체 시험 10개 파일 118개 통과. 배포 앱(`build-sha` 5c08ebf) 로그아웃 첫 화면도 같은 수와 상태. 로컬 출제자 화면의 개최 칸: 과거 시각, 5분 길이, 빈 칸은 `result`에 「막힘」, 지금 이 분과 미래 시각은 저장됨. 배포 앱의 한국 시각 저장은 확인하지 않음 |
| 2026-12-13 01:45 | c94551d | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0145-deploy-kst.md` | 없음 | 공고 2.6.10항: 배포 앱(Vercel)에서 사용자가 출제자A로 로그인한 탭에 `contest-starts` 2026-12-21T09:00, `contest-ends` 10:00을 넣어 저장하자 DB에 `2026-12-21 00:00:00+00`, `01:00:00+00`으로 저장됨(한국 시각 09:00, 10:00). 시험 대회 3개는 사용자가 허락해 시험 계정 조건으로 지움(3개 삭제) |
| 2026-12-13 01:47 | aa0303a(시험만, 구현 전) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0147-questions-before.md` | 없음 | 작업 5 2단계: 구현 전에 `tests/db/questions.test.ts`를 돌림. 49개 중 48개 실패(함수 없음), 1개 통과(익명은 함수를 못 부른다는 시험, 함수가 없어도 오류가 나서 통과) |
| 2026-12-13 01:52 | 89f67d7(파일), DB 적용은 사용자가 허락한 뒤 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0152-after-start-blocked.md` | 없음 | 작업 5, 공고 2.2절 3번: `004_questions.sql` 적용 뒤, 시작 시각이 1분 지난 대회에서 출제자 본인이 REST로 `qz_save_source`, `qz_save_question`(새 문항, 승인 문항 고치기), `qz_delete_question`, `qz_approve_question`을 부르면 모두 상태 400, 코드 P0001, `QZ_BLOCKED:시작한 대회는 … 수 없습니다.`로 막힘. DB의 자료와 문항(승인된 것과 초안)은 그대로. 커밋 89f67d7의 제목에는 「아직 적용 전」이라고 적혀 있으나 그 뒤 적용함 |
| 2026-12-13 01:53 | 95e45ea | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0153-questions.md` | 없음 | 작업 5: 함수 7개(공개 4, 비공개 3)가 모두 SECURITY DEFINER가 필요한 것은 그렇게, 공개 4개는 anon 실행 불가와 authenticated 실행 가능, 비공개 3개는 아무도 실행 불가. 전체 시험 11개 파일 172개 통과. 출제자 화면(`app/contests/[id]/`)은 아직 만들지 않음 |
| 2026-12-13 01:59 | 2c7af1e | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0159-setter-screen.md` | 없음 | 작업 5: 로컬 화면에서 출제자(시험출제자A)가 자료 저장, 문항 저장, 승인, 자료를 바꿔 승인이 풀림, 근거 없는 승인이 「막힘: 근거 문장이 자료에 없습니다.」, 고치기, 지우기를 눌러 확인. 표지 목록은 `source-text`, `source-save`, `question-*` 9개, `question-save`가 있고 `ai-draft`는 아직 없음(작업 9). 배포 앱에서는 확인하지 않음(아직 푸시하지 않음) |
| 2026-12-13 02:05 | 366ac5e(배포 앱) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0205-deploy-2610.md`, `tests/evidence/captures/20261213-0205-배포-출제자-승인.png` | 없음 | 작업 5, 공고 2.6.10항 순서를 배포 앱에서 Playwright MCP로 실행(로그인은 사용자가 함): 개최, 자료 저장, 문항 저장, 승인이 모두 통과. 승인한 카드에 본문이 글자로 있고 다른 초안의 본문은 없음(12/04 보완 5번). 2.6.11항 표지 점검 코드는 17개 표지, 오타 의심 0개(`ai-draft`는 작업 9). 시험 대회 2개는 시험 계정 조건으로 지움 |
| 2026-12-13 02:08 | 2731c8d(시험만, 구현 전) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0208-attempts-start-before.md` | 없음 | 작업 6 2단계: 구현 전에 `tests/db/attempts.test.ts`를 돌림. 25개 중 22개 실패(함수 없음), 3개 통과. 통과한 3개 중 2개(`unknown attempt returns nothing`, `unknown contest returns nothing`)는 함수가 없어 오류가 나서 통과한 것이고, `direct insert into qz_attempts is denied`는 쓰기 권한이 처음부터 없어서 통과 |
| 2026-12-13 02:11 | e9ba539 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0211-attempts-start.md` | 없음 | 작업 6: `005_attempts.sql` 적용 뒤 `attempts.test.ts` 25개 통과, 전체 12개 파일 204개 통과, `tsc`와 `eslint` 오류 없음. 함수 3개 모두 SECURITY DEFINER, `search_path` 빈 문자열, `qz_start_attempt`와 `qz_attempt_questions`는 anon 실행 불가, `qz_contest_summary`만 anon 실행 가능. 화면은 작업 8에서 만듦. 푸시하지 않음 |
| 2026-12-13 02:16 | bdd04f1 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0216-attempts-failure-recheck.md` | 없음 | 작업 6에서 처음 실패한 시험 2개의 재확인: 고치기 전 시험 코드(2731c8d)를 지금 구현에 그대로 돌리면 같은 2개가 실패함(23개 통과). 진단 결과 둘 다 시험의 잘못이고 구현은 맞음. (1) 항목 시험: 보인 항목 2개는 모두 playerA 본인의 응시(이 대회 1개, 다른 대회 1개)이고 playerB의 응시는 보이지 않음. 시험이 「본인의 모든 응시」를 「이 대회의 응시」로 잘못 가정함. (2) 제출 시각 시험: 갱신이 상태 400, 코드 23514, `new row for relation "qz_attempts" violates check constraint "qz_attempts_submit_after_start"`로 거부됨. 이 PC의 시각이 DB보다 약 1.08초 늦어 제출 시각이 시작 시각보다 1037ms 이름. 시험이 갱신의 오류를 확인하지 않아 상태가 in_progress로 남음. 앞서 0211 증거의 「시계 차이는 추정」은 이 오류 원문으로 확인됨 |
| 2026-12-13 02:21 | ef80fcf(시험만, 구현 전) | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0221-submit-leaderboard-before.md` | 없음 | 작업 7 2단계: 구현 전에 `submit.test.ts`와 `leaderboard.test.ts`를 돌림. 32개 모두 실패(함수 없음), 통과한 것은 없음. 출력은 줄이지 않고 전체를 저장함 |
| 2026-12-13 02:23 | 71768df | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0223-submit-leaderboard.md` | 없음 | 작업 7: `006_reads.sql` 적용 뒤 32개 모두 통과, 전체 14개 파일 239개 통과, `tsc`와 `eslint` 오류 없음. 함수 5개 모두 SECURITY DEFINER, `search_path` 빈 문자열, `qz_leaderboard`만 anon 실행 가능. 공고 12/04 보완 1번은 DB 쪽에서 확인함: 제한 시간 315초 뒤에도 문항과 선택지를 읽고(작업 6 시험), 그때 낸 답을 `is_late = true`, 0점으로 접수하고 순위표에서 뺌. result의 「지각」 문구는 화면(작업 8)에서 보임. 실제 315초를 기다리는 시험은 작업 11에서 함(이번 시험은 `shiftAttempt`로 시작 시각을 앞당김). 푸시하지 않음 |
| 2026-12-13 02:26 | f0352c6 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0226-rest-direct-check.md` | 없음 | 작업 7 사용자 요청 3건을 `fetch`로 PostgREST에 직접 보낸 요청과 응답 원문으로 확인함. 1) `qz_my_result`: 공개 전(진행 중, 종료 뒤 2분)에는 `correct_choice_text`가 null이고 공개 뒤에는 글이 나옴. 2) `qz_record_leave`: 자기 진행 중 응시는 1, 2로 늘고, 남의 응시와 제출 뒤는 400 `QZ_BLOCKED`, 없는 인자는 404, 숫자 넣기는 400, 표 직접 고치기는 403. 3) `qz_attempt_list`: 그 출제자만 200, 다른 출제자와 응시자는 400 `QZ_BLOCKED`, 로그인 안 함은 401. 고친 것 없음. 확인 스크립트는 임시 파일이라 지웠고 시험 행은 모두 지워짐(0행) |
| 2026-12-13 | c2e132b | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0237-player-flow.md` | 없음 | 작업 8 로컬 확인(앱 브라우저, 응시자A). 문항 5개 안에 answer-choice 4개씩, 밖에 0개. 새로 고침해도 같은 순서와 고른 답, start-attempt 0개. submit-answers 두 번 눌러도 result는 「제출: 3점」. 공개 전 my-answer-row 안에 금지 낱말 0개. 표지 점검 코드 ②는 세 화면 모두 0개. 이탈 횟수 DB와 화면 일치. 315초 뒤 재입장해도 문항이 남고 「지각」, 순위표 0행. 고친 것 없음. 배포 앱 확인은 아직 하지 않음 |
| 2026-12-13 | 5c0b606 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0243-deploy-player-flow.md` | 사례 10 | 작업 8 배포 앱 확인: 응시 시작, 새로 고침 뒤 같은 순서와 고른 답, 두 번 눌러도 「제출」만, 공개 전 내 답안 금지 낱말 0개, 표지 점검 ② 0개, 로그인하지 않은 요청의 순위표 확인. 첫 배포판에서 화면 전환이 4.9초 걸려 고침(738ms). 시험 데이터 정리 |
| 2026-12-13 02:50 | 9928fa0 | 구현 시작 - 작업 0 준비 | 없음(사용자가 직접 확인, DB 조회는 대화 기록) | `20261213-0249-이탈횟수-직접확인-배포-1.png`, `-2.png` | 작업 8 화면 이탈 횟수를 사용자가 배포 앱(build-sha 9928fa0)에서 직접 확인함. 시험응시자A로 응시를 시작해 다른 탭에 갔다가 돌아올 때마다 안내의 숫자가 정확히 1씩 늘었고, 여러 번 해서 13번이 됨(사용자 보고). 캡처 1: 주소 `/contests/68da050d-…`, 시험응시자A(응시자), 「응시 화면을 13번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」, 남은 시간 2분 59초, 문항 1부터. 캡처 2: 같은 화면 아래쪽, 「답안 내기」, 「응시를 시작했습니다.」, 순위표, 아래쪽 「판 9928fa0, 제출자 1947 송민서」. 캡처에 시각은 보이지 않음. 캡처 뒤 DB 조회(execute_sql, 02:5x)의 `leave_count`는 19이고 응시는 제출 전이었음. 캡처 시점은 13이었고, 사용자가 캡처 뒤에도 클로드 앱 대화창과 다른 창을 여러 번 오갔다고 알려 줌(사용자 보고). 그래서 DB 19가 맞다고 봄(화면 13은 캡처 시점의 값) |
| 2026-12-13 03:04 | c66fee4 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0304-ai-draft-local.md` | 없음 | 작업 9 로컬 확인(출제자A). 성공: 모델만 `nvidia/nemotron-3.5-lightning:free`로 덮어쓴 서버에서 「초안 3개를 만들었습니다.」, 근거 문장 3개 모두 자료에 그대로 있고 출처는 비어 있음. 단, 이 모델은 42초 걸려 코드의 20초 제한으로는 실패했고(시간 제한을 임시로 90초로 늘려 확인한 뒤 되돌림), 설정된 `nvidia/nemotron-3-ultra-550b-a55b:free`도 20초 안에 답하지 못해 실패함. 실패: 없는 모델 id에서 0.5초 만에 「실패: …직접 입력해 주세요.」, 포커스 `question-body`, 초안 수 3 그대로(OpenRouter 응답 400). 처음 시도는 `.env.local`의 키 줄이 안내 글이어서 실패했고 사용자가 실제 키로 바꿈 |
| 2026-12-13 03:10 | 83026db | 구현 시작 - 작업 0 준비 | `tests/evidence/20261213-0310-ai-draft-deploy.md` | 없음 | 작업 9 배포 확인. 설정된 모델이 20초 안에 답하지 못해(로컬 확인) 사용자 지시로 AI 호출 시간 제한 50초, maxDuration 60초로 올림(83026db). 배포 앱 build-sha 83026db에서 `ai-draft` 1회: 26.6초 만에 「초안 3개를 만들었습니다.」, 초안 카드 3개에서 6개로 |
| 2026-12-13 | (이 줄을 더한 커밋) | 구현 시작 - 작업 0 준비 | 없음(대화 기록의 SQL 출력) | 없음 | 작업 10 시작 전 정리: 사용자 지시로 시험 계정(`@example.test`)이 만든 시험 대회 2개(`[시험] AI 초안 확인`, `[시험] 이탈 횟수 직접 확인`)를 id와 만든 사람 조건으로 지움. 지운 행: 응시 1, 응시 항목 5, 문항 11, 자료 2, 대회 2. 지운 뒤 `qz_contests`, `qz_questions`, `qz_attempts`, `qz_sources` 모두 0행. 위 02:50 줄의 응시 데이터도 이때 사라짐 |

## 보고서 3.3절 4번 필수 대화 화면

공고 3.3절 4번은 대화 화면 3가지를 보고서에 내라고 한다. 캡처는 `tests/evidence/captures/`에 있다.

| 필수 화면(공고 3.3절 4번) | 캡처 파일 | 세션 이름 | 커밋과 원문 | 보이는 것 |
|---|---|---|---|---|
| Playwright MCP로 배포 앱의 기능을 시험한 대화 화면 | `20261213-0205-필수-Playwright-배포앱시험-1.png`, `20261213-0205-필수-Playwright-배포앱시험-2.png` | 작업 4 구현(세션 이름) | 배포 앱 build-sha `366ac5e`, 원문 `tests/evidence/20261213-0205-deploy-2610.md` | 1: 「Plugin playwright 사용함 2회」, 로그인 상태(시험출제자A)와 build-sha `366ac5e` 확인, 1단계(대회 개최) Playwright 호출의 입력과 출력 앞부분. 2: 같은 호출의 입력과 출력(`url`, `info`: 시작 시각 2026-12-25 09:00, 종료 시각 10:00, 정답 공개 시각 10:05). 공고 2.6.10항 순서 중 대회 개최 단계이고, 이어지는 자료 저장, 문항 저장, 승인 단계의 대화 화면은 이 캡처에 없음(원문은 위 증거 파일). PLAN 작업 10에서 기능 전체를 시험한 화면을 더함 |
| Supabase MCP로 테이블과 그 접근 설정(RLS 정책과 테이블 권한)을 확인한 대화 화면 | `20261212-0016-필수-MCP-RLS-권한확인-1.png`, `20261212-0016-필수-MCP-RLS-권한확인-2.png` | DB 테이블, 권한, RLS 구현 | a68e6fc를 적용한 직후, 원문 `tests/evidence/20261212-0018-rls.md` | 1: 7개 테이블의 `rls_enabled`, 권한(`acl`), 정책. 2: `qz_private` 보조 함수의 SECURITY DEFINER, 실행 권한 |
| 클로드에게 시켜 Supabase MCP로 그 접근 설정을 바꾼 대화 화면 | `20261212-0015-필수-MCP-설정변경-apply_migration.png` | DB 테이블, 권한, RLS 구현 | a68e6fc(`db/migrations/001_tables.sql`), 원문 `tests/evidence/20261212-0018-rls.md` | `apply_migration`(이름 `qz_001_tables`)의 입력 SQL 앞부분과 `{"success": true}` |

- 캡처 5장 모두 세션 이름은 보이고 시각은 보이지 않는다. Playwright 화면의 세션 이름 「작업 4 구현」은 세션의 제목이고, 이 시험은 작업 5를 확인할 때 한 것이다.
- 접근 설정을 바꾼 화면은 지금 테이블과 정책을 처음 만든 `apply_migration`이다. PLAN 작업 12 3단계에서 정책을 고치면 그 화면을 이 칸에 더한다.

## 클로드의 결과가 실제와 다른 사례

### 사례 1. 비밀 값 검색이 처음부터 통과할 수 없게 짜여 있었음

- 가. 클로드가 쓴 것: PLAN(커밋 5f6e4ba) 절차 E 4번은 커밋 전 비밀 값 검색의 「출력이 없어야 한다」고 했다. 그런데 같은 PLAN 작업 1의 redact 시험이 `sk-or-v1-123`, `sb_secret_456`, `"access_token":"abc"` 같은 가짜 값을 쓰고, 검색 패턴은 이 가짜 값과 DESIGN 289줄(검색어를 설명한 글)에도 걸린다. 그래서 PLAN대로 하면 검색이 비는 일이 없다.
- 나. 실제: 고치기 전 커밋 22e7589에서 검색 결과가 5줄(PLAN 2줄, redact.test.ts 2줄, DESIGN 1줄). 원문은 증거 파일에 있다. 실제 비밀 값은 0건이다. 같은 단계에서 클로드(이 세션)가 두 가지를 더 놓쳤다. 첫 검색 결과를 `tail -6`으로 잘라 보아 DESIGN 줄을 처음 요약에서 빠뜨렸고, 그 검색 결과를 가리기 스크립트 없이 증거 파일에 붙였다(사례 2).
- 다. 고친 것: 시험의 가짜 값을 조각내어 쓰고(78c4d38), 검색 패턴을 실제 키 모양(`sk-or-v1-` 뒤 16자 이상, `sb_secret_` 뒤 16자 이상, 토큰 값 8자 이상)으로 좁혔다(PLAN 62, 609줄, TEST-PLAN 472줄). 실행할 때 만든 진짜 모양 값 4개는 걸리고 가짜 값과 설명 글은 걸리지 않음을 확인한 뒤, 저장소와 기록 전체 검색이 0건이다.

### 사례 2. 증거 원문을 가리기 스크립트 없이 저장함

- 가. 클로드가 틀리게 만든 판이 든 커밋: **22e7589**(`chore: 고치기 전 상태 기록 (작업 1 증거, 비밀 값 검색이 시험용 가짜 값 4줄에 걸림)`). 규칙과 클로드가 한 것: PLAN(커밋 5f6e4ba) 절차 E 1번은 시험 명령 앞에 `git log -1 --oneline`을 먼저 실행하고, 2번은 「출력은 반드시 가리기 스크립트를 거쳐 저장한다」고 정했다(DESIGN 10장 커밋 4fc72a9, TEST-PLAN 7장 3번 커밋 2a1422c도 같음). 클로드(세션 「구현 시작 - 작업 0 준비」)는 작업 1에서 커밋 전 비밀 값 검색 결과를 `{ …; git grep …; } >> "$f"`로 증거 파일에 바로 붙였다. `| node tests/redact.mjs`와 `git log -1 --oneline`이 둘 다 빠졌다. 그 파일 1줄에는 「비밀 값은 [가림]으로 바꿈」이라고 적혀 있어, 파일 머리의 말과 내용이 어긋났다. 클로드는 이 상태를 커밋 22e7589로 남겼다.
  - 참고 캡처(가.의 증거로 쓰지 않음): `tests/evidence/captures/20261212-0005-사례2-클로드보고-1.png`, `-2.png`. 세션 「구현 시작 - 작업 0 준비」에서 클로드가 사례 2를 설명한 보고이고, 세션 이름은 캡처에 보인다. 시각은 캡처에 보이지 않으며, 파일 이름의 00:05는 캡처를 저장한 시각이다. 이 보고는 고친 뒤(769cd64)의 설명이다. 가리기 없이 붙이던 당시의 대화 화면은 아니다.
- 나. 실제(직접 확인한 명령과 출력, 원문 `tests/evidence/20261211-2358-redact-skip-before.md`, 확인한 판 e605e5b):
  - `node tests/redact.mjs < tests/evidence/20261211-1948-deploy-footer.md | diff tests/evidence/20261211-1948-deploy-footer.md - | grep -E '^[0-9]'` → `25,28c25,28`. 가리기를 거치면 바뀌는 줄이 25~28줄, 4줄이다.
  - 같은 diff의 `grep -c '^<'` → `4`.
  - `git log --format='%h %s' -S'<시험용 가짜 secret 키 값>' -- tests/evidence/20261211-1948-deploy-footer.md` → `22e7589 chore: 고치기 전 상태 기록 (작업 1 증거, 비밀 값 검색이 시험용 가짜 값 4줄에 걸림)`. 이 4줄을 넣은 커밋이 22e7589다.
  - 4줄은 PLAN과 `tests/redact.test.ts`에 있던 시험용 가짜 값(`sk-or-v1-123`, `sb_secret_456`, `"access_token":"abc"` 등)이다. 실제 비밀 값은 없다.
  - 같은 파일 51줄은 클로드가 쓴 설명 글인데, 가리기 스크립트가 글 속 `sk-or-v1-`까지 [가림]으로 바꿔 「패턴 글자 `[가림]`를 [가림]으로」가 되었다. 설명이 뜻을 잃었다(`grep -n` 결과 51줄). 이 줄은 8e812c6에서 들어갔다.
- 다. 고친 것: 고치기 전 상태를 aca0e3e로 커밋한 뒤, 같은 실수를 잡는 시험 `tests/evidence.test.ts`를 먼저 썼다. 이 시험은 `tests/evidence/`의 모든 원문이 가리기를 한 번 더 거쳐도 바뀌지 않아야 통과한다. 고치기 전에는 그 증거 파일에서 실패했다. 증거 파일 전체를 가리기 스크립트로 다시 저장했고, 바뀐 줄은 시험용 가짜 값이 든 4줄뿐이었다(덧붙인 안내 때문에 27~30줄로 밀림). 그 덩어리 위에는 처음에 가리기와 `git log -1 --oneline` 없이 붙였다는 것과 그때의 판(9a60c41에 커밋하지 않은 변경을 더한 작업 트리)을 적었다. 51줄 설명 글은 가려질 글자를 빼고 다시 썼다. 고친 뒤 `npx vitest run` 3개 파일 14개 시험 통과, 같은 diff 출력 없음(exit=0), 비밀 값 검색 0건(원문 `tests/evidence/20261212-0000-redact-skip-after.md`).
  - 덧붙임: 덧붙인 안내를 처음 쓸 때 클로드가 그때의 판을 「9f6620e」로 잘못 적었다. 커밋 전에 `git reflog`로 확인해 9a60c41로 고쳤다.

### 사례 3. 설계와 계획이 말한 Supabase 기본 권한이 실제와 다름

- 가. 클로드가 쓴 것: DESIGN(커밋 4fc72a9) 5.2절은 「Supabase는 새 테이블에 anon과 authenticated 권한을 기본으로 주고, 새 함수에는 PUBLIC 실행 권한을 기본으로 준다」고 적고, 그래서 anon과 authenticated에서 회수하기만 하면 된다고 했다. PLAN(커밋 5f6e4ba) 작업 2는 시험 도우미 `admin()`(secret 키, 곧 service_role)으로 `qz_profiles`를 읽고, 3단계에서 「`ALTER DEFAULT PRIVILEGES`로 이후 함수의 PUBLIC 실행 권한 회수」를 하라고 했다. 두 문서 모두 service_role의 테이블 권한은 다루지 않았다.
- 나. 실제(작업 2를 적용하기 전에 Supabase MCP로 확인, 만든 것은 모두 되돌림, 원문 `tests/evidence/20261212-0012-default-privileges-probe.md`):
  - 새 테이블의 권한은 `{postgres=arwdDxtm/postgres,anon=Dxtm/postgres,authenticated=Dxtm/postgres,service_role=Dxtm/postgres}`이다. anon과 authenticated는 SELECT, INSERT, UPDATE, DELETE를 기본으로 받지 않는다(TRUNCATE, REFERENCES, TRIGGER, MAINTAIN만 받음). service_role도 같아서, GRANT하지 않으면 `admin()`이 `qz_` 테이블을 읽거나 쓰지 못한다.
  - 새 함수의 권한은 NULL(PUBLIC 실행 가능)이다. 이것은 DESIGN이 맞다.
  - 대화 화면 캡처: `tests/evidence/captures/20261212-0012-사례3-기본권한-확인-1.png`(호출 1), `-2.png`(호출 2). Supabase MCP `execute_sql`의 입력과 오류 응답이 보인다. 세션 이름 「DB 테이블, 권한, RLS 구현」은 캡처 위에 보이고, 시각은 캡처에 보이지 않는다. 고치기 전 상태임은 세션 이름과 원문 파일의 판(46b2553, 001 적용 전)으로 보인다.
  - `alter default privileges in schema public revoke execute on functions from public` 뒤에 만든 함수도 권한이 NULL이다. 스키마를 지정하면 효과가 없다. 스키마를 지정하지 않은 `alter default privileges for role postgres revoke execute on functions from public` 뒤에는 `{postgres=X/postgres}`이고 anon, authenticated 모두 실행할 수 없다.
- 다. 고친 것: 위 확인을 커밋(15ebca7)한 뒤 `db/migrations/001_tables.sql`(a68e6fc)을 썼다. `qz_` 테이블 7개에 service_role의 SELECT, INSERT, UPDATE, DELETE를 주고, 함수 기본 권한 회수는 스키마를 지정하지 않은 `alter default privileges for role postgres revoke execute on functions from public`으로 했다. 적용 뒤 MCP 조회에서 7개 테이블의 권한이 `service_role=arwdDxtm`, 전역 기본 권한이 `{postgres=X/postgres}`이고, `node tests/db/setup-test-users.mjs`(admin으로 `qz_profiles`를 읽고 넣음)와 rls 시험 24개가 통과했다(원문 `tests/evidence/20261212-0018-rls.md`). DESIGN 5.2절 글은 고치지 않고 이 사례로 남긴다.

### 사례 4. 가리기 스크립트가 Authorization 헤더 뒤의 닫는 따옴표까지 지움

- 가. 클로드가 틀리게 만든 판이 든 커밋: **635bfb1**(`feat: build-sha 자르기(shortSha)와 증거 가리기(redact) 추가 (작업 1)`). `tests/redact.mjs` 11줄의 규칙 `/(Authorization:\s*Bearer\s+)\S+/gi`는 공백이 아닌 글자를 모두 값으로 보아, `-H "Authorization: Bearer <토큰>"`처럼 따옴표로 싼 헤더에서 닫는 따옴표까지 `[가림]`으로 바꾼다. DESIGN(커밋 4fc72a9) 10장은 「값만 `[가림]`으로 바꾸고 이름은 남긴다. 명령, 상태 코드, 나머지 응답은 고치지 않는다」고 정했다.
- 나. 실제:
  - 세션 「DB 테이블, 권한, RLS 구현」에서 REST 직접 요청 원문을 처음 저장할 때(00:48 무렵) 명령 줄이 `-H "Authorization: Bearer [가림]`으로 끝나 닫는 따옴표가 없어졌고, 함께 저장한 스크립트 본문도 실제 파일과 달라졌다. 클로드가 저장한 파일을 읽다가 찾았다. 그 파일은 커밋하지 않고 지웠으며, 내용은 그 세션의 도구 출력에만 있다. 헤더 이름을 변수 `$AUTH`로 빼서 다시 저장한 것이 `tests/evidence/20261212-0048-rest-direct.md`이다.
  - 고치기 전 판에서 다시 재현함(원문 `tests/evidence/20261212-0054-redact-quote-before.md`, 판 cececaf): 입력 `curl -H "Authorization: Bearer $TOKEN" "$URL"`의 따옴표는 4개인데, 가리기를 거친 출력은 `od -c`에서 `[가림]` 바로 뒤에 `"`가 없고 따옴표 수가 `3`이다.
  - 토큰이 새지는 않았다. 문제는 가린 원문이 실행한 명령과 달라지는 것이다.
- 다. 고친 것: 고치기 전 상태를 925395c로 커밋한 뒤, 따옴표를 지키는 시험 4개(큰따옴표, 작은따옴표, 그리고 규칙마다 따옴표 수가 그대로인지 보는 시험 6개 가운데 Authorization 2개)가 실패함을 보고, 규칙의 값 부분을 `\S+`에서 `[^\s"'`]+`로 바꿨다(2d6bded). 같은 명령을 다시 실행하니 `[가림]` 뒤에 `"`가 남고 따옴표 수가 `4`이며, redact와 증거 시험 26개가 통과했다(원문 `tests/evidence/20261212-0055-redact-quote-after.md`). 이미 커밋한 증거 원문은 모두 가리기를 한 번 더 거쳐도 바뀌지 않는다(`tests/evidence.test.ts` 통과).

### 사례 5. 호출 바로 앞에 쓴 문장을 「그대로」 알려 준다고 했으나 화면과 다름

- 가. 클로드가 한 보고: 세션 「DB 테이블, 권한, RLS 구현」에서 사용자가 3.3절 4번 캡처 위치를 묻자(2026-12-12 00:19 뒤, 00:47 전), 클로드가 Supabase MCP 호출 앞에 「네가 쓴 문장을 그대로」 알려 달라는 요청에 문장 4개를 인용했다. 그 가운데 2개는 다음과 같다.
  - 「현재 DB에는 `qz_` 테이블과 `qz_private` 스키마가 없고, 시험 계정도 없습니다. 그런데 기본 권한(pg_default_acl)이 DESIGN 5.2절 설명과 달라 보여서, 아무것도 남기지 않는 시험(예외를 일으켜 전부 되돌림)으로 실제 동작을 확인하겠습니다.」
  - 「모두 통과했습니다(rls 24개, 전체 41개). EVIDENCE에 적기 전에 하나 더 확인합니다. …」
- 나. 실제: 사용자가 찍은 캡처의 화면 문장은 이와 다르다.
  - `20261212-0012-사례3-기본권한-확인-1.png`: 「현재 DB에는 `qz_` 테이블과 `qz_private` 스키마, 시험 계정이 없어서, 기본 권한(pg_default_acl)이 DESIGN 5.2절과 다르게 보이는지 예외로 전부 되돌리는 시험으로 확인하겠습니다.」
  - `20261212-0019-보조함수-실행권한-확인-1.png`: 「모든 테스트가 통과했습니다(RLS 24개, 전체 41개). 다음으로 SQL 주석의 「authenticated에 실행 권한 필요」라는 주장을 실행 권한을 빼고 실제로 실패하는지 확인해 보겠습니다.」
  - 나머지 2개(「PLAN 4단계대로 적용 전에 커밋하고, Supabase MCP로 적용합니다.」, 「Ssuccessfully 적용했습니다. …」)는 `20261212-0015-필수-MCP-설정변경-apply_migration.png`의 화면과 같다.
  - 클로드는 자기 기록의 문장을 인용했고 화면을 확인하지 않았다. 화면 문장이 왜 다른지는 확인하지 않음.
- 다. 고친 것: 고칠 코드나 문서는 없다. 앞으로 화면 위치를 알려 줄 때는 문장 대신 호출 이름과 입력 첫 줄(예: `apply_migration` `qz_001_tables`)을 함께 알린다.

### 사례 6. 대회 목록이 「전부」가 아니라 1000개에서 잘림

- 가. 클로드가 쓴 것: DESIGN(커밋 4fc72a9) 7장은 「대회 목록 전부(쪽 나누기 없음)」, 공고 2.6.1항 12/04 보완은 「개수 제한을 두지 않음」이다. 클로드가 만든 첫 화면 코드(커밋 cb35b99, `app/page.tsx`)는 `.limit`이나 `.range` 없이 `select`만 해서 개수 제한이 없다고 보았다.
- 나. 실제: Supabase REST는 한 번에 최대 1000행만 돌려준다. DB에 시험 대회 1013개를 넣고 로컬 첫 화면을 열자 `contest-link`가 1000개였다(원문 `tests/evidence/20261213-0136-contest-list-limit-before.md`, 판 8821050). 코드에 제한이 없어 보여도 숨은 제한이 있었다. 사용자가 요청한 「코드와 화면 확인」 가운데 코드만 읽었다면 놓쳤을 것이다. 공고의 50개 기준에는 영향이 없지만 「개수 제한을 두지 않음」은 어겼다.
- 다. 고친 것: 고치기 전 시험 `tests/unit/fetch-all.test.ts`를 먼저 쓰고(6970449, 모듈이 없어 실패), 한 쪽이 가득 차면 다음 쪽을 이어 읽는 `lib/fetch-all.ts`를 만들어 첫 화면에 썼다(5c08ebf). 같은 대회 행이 같은 시각에 만들어져도 쪽 사이에 겹치거나 빠지지 않도록 정렬에 `id`를 더했다. 고친 뒤 같은 1013개에서 `contest-link` 1013개, 서로 다른 주소 1013개(원문 `tests/evidence/20261213-0137-contest-list-limit-after.md`).

### 사례 7. 새 파일 첫 줄의 생성 시각을 확인하지 않고 적음

- 가. 클로드가 한 것: 사용자의 전역 CLAUDE.md 7장은 새 파일의 생성 일시를 「추측하지 않고」 PowerShell로 확인해 적으라고 한다. 클로드는 작업 4와 5에서 새 파일 10개의 첫 줄 시각을 한 번 확인한 시각에서 어림해 적었다.
- 나. 실제(작업 5, 직접 확인한 명령): 파일 생성 시각과 첫 커밋 시각을 `git log --diff-filter=A`와 파일 시스템으로 읽어 비교하니 10개 중 7개가 달랐다. 예: `db/migrations/004_questions.sql`은 01:55로 적었으나 실제 생성은 01:48로, 적은 시각이 실제 시각보다 뒤였다(`lib/kst.ts` 01:12 대 01:10, `app/actions/contests.ts` 01:20 대 01:11 등).
- 다. 고친 것: 파일 생성 시각과 첫 커밋 시각 중 이른 쪽으로 10개의 첫 줄을 고쳤다(95e45ea). 앞으로는 새 파일을 만들 때마다 PowerShell로 시각을 확인한다. 파일 시스템의 생성 시각은 편집 도구가 파일을 다시 쓰면 바뀌므로(`tests/db/questions.test.ts`가 그 예), 이른 쪽을 쓴다.

### 사례 8. 고치던 문항을 지워도 양식이 「문항 고치기」로 남음

- 가. 클로드가 한 것: 출제자 화면의 「지우기」를 만들면서, 지우려는 카드가 위쪽 양식에 불러와 고치는 중인 카드인지 보지 않았다.
- 나. 실제(작업 5, 화면에서 직접 확인): 카드를 「고치기」로 불러온 뒤 같은 카드를 「지우기」로 지우니 결과는 「지움」인데 양식은 「문항 고치기」와 지운 문항의 값을 그대로 가졌다. 이 상태로 저장하면 이미 없는 문항을 고치려 해 「막힘: 문항을 찾을 수 없습니다.」가 난다. `tests/evidence/20261213-0159-setter-screen.md`의 7번.
- 다. 고친 것: 지운 카드가 불러온 카드면 양식을 비운다(`SetterPanel.tsx`의 `onDelete`). 같은 순서로 다시 확인하니 「문항 넣기」로 돌아가고 양식이 비었다(같은 파일의 8번). 화면 쪽 상태라 자동 시험은 쓰지 않았고 화면에서만 확인했다.

### 사례 9. 증거 파일의 시험 출력을 120줄에서 잘라 저장함

- 가. 클로드가 한 것: 작업 6의 구현 전 시험 결과(`20261213-0208-attempts-start-before.md`)를 `head -120`으로 잘라 저장하고, 「22개 실패, 3개 통과」라고 보고했다.
- 나. 실제(저장한 파일을 `grep`으로 확인): 잘린 파일에는 요약 줄(`Test Files`, `Tests`)이 없고 「Failed Tests 22」 줄만 있었다. 실패 추적이 길어서 요약이 120줄 밖으로 밀려났다. 보고한 숫자를 증거 파일이 뒷받침하지 못했다.
- 다. 고친 것: 잘라내지 않고 같은 시험을 다시 돌려 전체 출력으로 다시 저장했다(f0dc61f). 요약 줄 「22 failed | 3 passed (25)」가 파일에 있음을 `grep`으로 확인했다. 앞으로 증거 파일에는 출력을 줄이지 않는다.

### 사례 10. 배포 함수가 미국 동부에서 돌아 응시 시작 뒤 화면 전환이 4.9초 걸림

- 가. 클로드가 한 것: 작업 8의 응시자 화면을 만들고 로컬에서만 확인한 채 푸시했다. DB가 서울 쪽이라는 것, 배포 함수의 지역이 기본값(미국 동부)이라는 것, 대회 화면이 질의를 순서대로 기다린다는 것을 함께 따져 보지 않았다.
- 나. 실제(배포판 2885301, `tests/evidence/20261213-0243-deploy-player-flow.md`의 1번): `start-attempt`를 누르고 `attempt-question`이 생기기까지 4895ms, 대회 화면 한 번 받는 데 1.9~3.7초였고 함수 지역은 `iad1`이었다. 로컬에서는 3초 안에 바뀌어 보였다. 채점 프로그램이 5초 안에 문항을 기다리면 아슬아슬하다. 기능은 맞았고 느렸을 뿐이다.
- 다. 고친 것(5c0b606): `vercel.json`에 `regions: ["icn1"]`, 대회 화면의 독립된 읽기를 `Promise.all`로 함께 보냄, 서버 동작의 로그인 확인에서 프로필 조회를 뺌. 고친 뒤 같은 측정으로 화면 전환 738ms, 화면 한 번 받기 200~530ms, 지역 `icn1`(같은 파일의 2번). 로컬 시험으로는 잡히지 않는 문제라 배포 앱에서만 찾을 수 있었다. 앞으로 화면 작업은 배포판에서 시간도 함께 잰다.

## 계획과 다르게 한 것

| 날짜 | 무엇 | 계획 | 실제 | 까닭 |
|---|---|---|---|---|
| 2026-12-11 | Vercel의 `OPENROUTER_API_KEY` 적용 환경 | PLAN 작업 0: Production, Preview, Development | Sensitive로 Production, Preview만 | Sensitive 변수는 Development를 고를 수 없음. 로컬은 `.env.local`을 씀 |
| 2026-12-11 | 비밀 값 검색 패턴 | PLAN 절차 E 4번, 작업 13 3단계 | 실제 키 모양으로 좁힌 패턴 | 위 사례 1 |
| 2026-12-11 | Vitest 설정 파일 이름 | PLAN 작업 1: `vitest.config.ts` | `vitest.config.mts` | `.ts`로 두면 Vite가 ESM 문법 경고를 냄 |
| 2026-12-11 | redact가 가리는 것 | PLAN 작업 1 시험 6개 | 시험 3개를 더함(주소 속 토큰, JWT 단독, JSON 헤더 속 `sb-…-auth-token`) | 절차 E 3번의 가릴 목록에 있으나 시험이 없던 것 |
| 2026-12-12 | service_role의 `qz_` 테이블 권한 | DESIGN 5.2절, PLAN 작업 2: 다루지 않음 | SELECT, INSERT, UPDATE, DELETE를 줌 | 사례 3. 주지 않으면 시험 준비 스크립트가 테이블을 읽거나 쓰지 못함. 앱 실행에는 secret 키를 쓰지 않음 |
| 2026-12-12 | 함수 기본 권한 회수의 범위 | PLAN 작업 2 3단계: `ALTER DEFAULT PRIVILEGES` | 스키마를 지정하지 않은 `for role postgres`로 함. 그래서 이 Supabase 프로젝트 전체(장보기 앱 포함)에서 이후 postgres가 만드는 함수는 PUBLIC 실행 권한이 없음 | 사례 3. 스키마를 지정하면 효과가 없음. 지금 장보기 앱에는 함수가 없어 영향 없음 |
| 2026-12-12 | `qz_private` 보조 함수의 실행 권한 | DESIGN 5.2절: `qz_private` 스키마 권한을 anon, authenticated에서 회수 | 스키마 권한은 회수하고, 보조 함수 2개의 실행 권한만 authenticated에 줌 | 정책은 요청한 사람의 권한으로 보조 함수를 부름. 실행 권한을 빼면 42501로 실패함을 확인함(`tests/evidence/20261212-0018-rls.md` 끝, 캡처 `20261212-0019-보조함수-실행권한-확인-1.png`, `-2.png`). 스키마는 PostgREST에 노출하지 않음 |
| 2026-12-12 | 작업 2의 시험 | PLAN 작업 2 1단계의 시험 17개 | 실제 행에서 읽기 정책을 보는 시험 7개를 더하고, 직접 쓰기 시험은 권한 거부 코드(42501)까지 봄 | PLAN 시험은 테이블이 비어 있어도 통과해 보조 함수를 쓰는 정책이 평가되지 않음. `score` 직접 수정은 권한이 열려 있어도 제약에 걸려 실패하므로 결과만 봐서는 권한을 증명하지 못함 |
| 2026-12-12 | 작업 3 파일 | PLAN 작업 3: `lib/supabase/browser.ts`를 만듦 | 만들지 않음. 대신 `components/RoleForm.tsx`, `lib/redirect.ts`, `tests/unit/redirect.test.ts`, `.claude/launch.json`을 만듦 | 깃허브 로그인 시작도 Server Action(`loginWithGithub`)이 하므로 브라우저 Supabase 클라이언트가 필요 없음(DESIGN 4장은 브라우저에서 쓰는 Supabase 기능을 깃허브 로그인 시작뿐으로 둠). 역할 고르기 양식은 결과를 보이려고 클라이언트 컴포넌트로 나눔. 돌아갈 주소 검사를 시험하려고 함수로 뺌. launch.json은 로컬 개발 서버 실행용 |
| 2026-12-12 | 작업 3 시험 | PLAN 작업 3 1단계 | 역할 고르기 동시 요청 시험, 역할이 있는 응시자가 다시 고르기 시험, `safeNext` 시험을 더하고, 막힘 시험은 까닭 글까지 봄 | PRD F2-6(동시 요청)과 H24(돌아갈 주소)에 시험이 없었음. 막힘 시험을 고르기 시험보다 먼저 두지 않으면 「이미 골랐음」으로 막혀 뜻 없이 통과함 |
| 2026-12-12 | 역할 없는 로그인 사용자 | PLAN 작업 3 5단계: 쓰기 화면에 오면 `/onboarding`으로 보냄 | 이메일 로그인과 깃허브 콜백 뒤에 `/onboarding`으로 보내고, 첫 화면에는 「역할 고르기」 링크를 둠. 쓰기 화면 보내기는 작업 4, 5에서 그 화면을 만들 때 넣음 | 작업 3에는 쓰기 화면이 없음. DESIGN 12장대로 목록과 순위표는 외부인처럼 봄 |
| 2026-12-12 | 깃허브 로그인 실패 | DESIGN, PLAN에 없음 | `/login?error=github`로 보내고 `result`에 「막힘: 깃허브 로그인을 마치지 못했습니다. 다시 시도해 주세요.」 | 콜백에서 코드가 없거나 교환이 실패한 경우에 빈 화면을 보이지 않으려고(PRD F1-4) |
| 2026-12-12 | 테이블 제약 | DESIGN 5.1절 | 더함: `display_name`에 앞뒤 공백과 `@` 금지, 응시의 `submitted_at`, `score`, `is_late`가 함께 NULL이거나 함께 값이 있음, `submitted_at >= started_at`, `qz_attempt_items`의 `choice_order`가 1~4의 순열, `(attempt_id, question_id)` UNIQUE, `position` 1~20 | DESIGN 5.3절 함수 규칙을 테이블에서도 한 번 더 막음 |
| 2026-12-13 | 작업 4 보조 함수 | PLAN 작업 4: `qz_create_contest`, `qz_update_contest`만 | `qz_private.contest_problem(title, starts_at, ends_at)`을 더함(제목, 시각, 길이 검사를 한 곳에 둠) | 개최와 수정이 같은 검사를 쓰므로 한 곳에 두어 하나만 고쳐지는 일을 막음. 실행 권한은 아무에게도 주지 않고 두 함수(SECURITY DEFINER)만 부름 |
| 2026-12-13 | 개최 칸의 입력 검사 | PLAN, DESIGN에 없음 | 개최 칸에 `required`, `maxLength`, `min`을 두지 않음(`noValidate`) | 브라우저가 먼저 막으면 `result`에 「막힘」이 보이지 않음. 공고의 시간 규칙은 DB가 막고 그 결과를 `result`로 보이는 것이 기준이라서 |
| 2026-12-13 | 개최 실패 뒤 양식 | PLAN에 없음 | 실패하면 넣은 제목과 시각을 양식에 그대로 남김 | React 19가 양식 동작이 끝나면 칸을 비움 |
| 2026-12-13 | 대회 목록의 상태 글 | DESIGN 1장: 시간 판정은 DB의 `now()` | 목록의 「시작 전, 진행 중, 끝남」 글은 Next.js 서버의 시각으로 만듦 | 판정이 아니라 보이는 글임. 지금은 DB 시각을 돌려주는 읽기 함수가 없음(작업 6의 `qz_contest_summary`가 처음). 시간 규칙의 판정은 모두 DB 함수가 함 |
| 2026-12-13 | 개최 뒤 이동 | PLAN 작업 4: 개최하면 `/contests/<id>`로 감 | 코드는 그대로 하지만 `/contests/[id]` 화면은 작업 5에서 만들어서, 그 전까지 이동한 곳이 404임. 첫 화면의 `contest-link`도 같음 | 작업 4와 5를 따로 커밋하고 배포하므로 작업 5 전 배포는 404가 있음. 이 사이에 채점 시험을 하지 않음 |
| 2026-12-13 | 시험 도우미 | PLAN 작업 4: `makeContest`, `shiftContest` | `startOfThisMinute`, `deleteMadeContests`를 더함. `makeContest`가 만든 대회는 시험이 끝나면 지움 | 「지금 이 분」 시험이 분이 바뀌는 순간에 우연히 실패하지 않게 하고, 시험 대회가 공개 목록에 남지 않게 함(작업 14의 정리 스크립트는 따로 만듦) |
| 2026-12-13 | 한국 시각 저장 확인 | PLAN 작업 10 2단계(배포 앱 시험)에서 할 것을 앞당김 | 작업 4에서 배포 앱으로 먼저 확인함. 시험 대회 4개 가운데 `[시험] 한국 시각 확인 배포` 1개만 남김(작업 5의 화면 확인에 씀) | 사용자 요청. 원문 `tests/evidence/20261213-0145-deploy-kst.md` |
| 2026-12-13 | 목록 읽기 방식 | PLAN 작업 4 5단계: 목록은 `created_at` 내림차순으로 전부 | `created_at`, `id` 내림차순으로 1000개씩 쪽을 이어 읽어 전부 모음(`lib/fetch-all.ts`) | 사례 6. 화면에는 쪽 나누기가 없고, 읽는 쪽만 나눔 |
| 2026-12-13 | 시험 대회 정리 | PLAN 작업 14 2단계: 정리 스크립트는 12/13 저녁 | 개수 확인용 시험 대회 1010개는 Supabase MCP로 바로 지움(시험 계정이 만든 것, 딸린 행 없음). 나머지 시험 대회 3개(`[시험] 지금 이 분`, `[시험] 한국 시각 확인 로컬`, `[시험] 끝난 대회`)는 남아 있음 | 공개 목록에 1010개가 남지 않게 함. 첫 삭제 요청은 사용자가 거절했고, 조건을 좁혀 사용자 지시에 따라 다시 요청함(원문 `tests/evidence/20261213-0141-contests-screen.md` 3번) |
| 2026-12-13 | 작업 5 보조 함수 | PLAN 작업 5: `norm_ws`, `approval_problem` | `qz_private.lock_own_contest(contest_id, 할 일)`를 더함(대회 행을 잠그고 로그인, 소유자, 시작 전을 한 번에 검사) | 자료 저장, 문항 저장, 삭제, 승인이 같은 검사를 쓰게 하고, 시작 시각 판정과 쓰기를 한 트랜잭션에 둠 |
| 2026-12-13 | 문항을 고칠 때의 origin | DESIGN 5.3절: `qz_save_question(..., origin)` | 고칠 때는 `p_origin`을 쓰지 않고 처음 만든 방식(`manual` 또는 `ai`)을 그대로 둠 | AI 초안을 출제자가 고쳐도 AI에서 시작한 문항임이 남게. 시험 `editing keeps the original origin` |
| 2026-12-13 | 문항 저장의 입력 검사 | DESIGN 5.3절: 본문과 선택지 4개는 비어 있지 않음, 정답 1~4 | 선택지가 비어 있으면 저장 단계에서 막음(승인 단계의 「빈 선택지」 검사는 그대로 둠). 문항 길이 상한은 두지 않음(자료만 20,000자) | DESIGN대로. 공고와 PRD에 문항 길이 상한이 없음 |
| 2026-12-13 | 04 적용 방식 | PLAN: 파일을 적용 | 첫 적용 요청은 파일에서 주석 줄만 뺀 SQL이라 사용자가 거절함. 사용자에게 DROP, DELETE, TRUNCATE, UPDATE의 줄과 영향을 설명한 뒤 허락받아 파일 내용을 주석까지 그대로 적용함 | 사용자 요청 |
| 2026-12-13 | 적용한 SQL | PLAN: `db/migrations/003_contests.sql`을 적용 | `apply_migration`에는 파일에서 주석만 뺀 SQL을 넣음 | 파일과 DB 정의는 같고 주석만 다름. 마감 판 `db/schema.sql`은 DB에서 내보냄 |
| 2026-12-13 | `ai-draft` 단추 | DESIGN 7장: 출제자 구역에 `source-text`, `source-save`, `ai-draft` | 작업 5에서는 `ai-draft`를 두지 않음. 작업 9에서 AI 연결과 함께 더함 | 눌러도 아무 일도 하지 않는 단추는 공고 2.6절의 표지를 거짓으로 채우는 것이 된다. 그래서 동작하게 만들 때 더함 |
| 2026-12-13 | 화면에 더한 것 | DESIGN 7장에 없음 | 「고치기 취소」 단추(양식을 비움, 표지 없음), 자료를 바꿔 승인이 풀린 문항 수를 알리는 result 문구 | 고치다 마음을 바꿀 길이 있어야 하고, 승인이 조용히 풀리면 출제자가 모름 |
| 2026-12-13 | 시작 뒤 문항 보기 | DESIGN 7장: 출제자, 시작 뒤는 문항을 읽기 전용으로 | 문항 본문, 선택지, 정답, 승인 여부만 보임(근거와 출처는 안 보임) | 응시 목록과 순위표는 작업 6 이후. 출제자 본인에게만 보이는 화면임 |
| 2026-12-13 | `qz_attempt_questions`의 반환 열 이름 | PLAN 작업 6: `position`을 반환 열로 | 열 이름은 PLAN 그대로이나 SQL에서는 `"position"`으로 따옴표를 붙임. 응답의 키는 `position` | `position`은 예약어라 따옴표 없이는 구문 오류가 남(첫 적용이 실패함). 키 이름은 같아 화면 코드에는 영향이 없음 |
| 2026-12-13 | 시험 도우미 | PLAN 작업 6: `startedContest`, `shiftAttempt` | 계획대로 더하고, `deleteMadeContests`가 응시 행(답안, 항목, 응시)도 지우게 넓힘 | 응시를 만드는 시험이 늘어 대회를 지우려면 응시를 먼저 지워야 함(FK) |
| 2026-12-13 | 시험이 늘어난 것 | PLAN 작업 6의 시험 12개 | 25개로 늘림: 시작 전과 끝난 뒤 막힘, 승인 문항 20개와 초안 제외, 제한 시간과 대회 종료 뒤 읽기, 직접 수정과 삭제 막힘, `qz_contest_summary` 4개 | 검토 초점 5(제한 시간이 지난 뒤에도 문항이 보여야 함)와 DESIGN 5.4절의 요약 함수를 시험이 덮도록 |
| 2026-12-13 | `qz_submit`의 입력 검사 | DESIGN 5.3절: 그 응시의 문항만, 선택 1~4, 같은 문항은 한 번, 어기면 전체를 막음 | 계획대로이고, 형식(배열이 아님, 객체가 아님, `question_id`가 uuid가 아님, `choice`가 숫자가 아니거나 정수 1~4가 아님)도 모두 `QZ_BLOCKED`로 막음. 답을 보내지 않은 문항은 틀린 것으로 셈 | 형식이 틀린 입력이 DB 오류(`22P02` 등)로 새지 않고 「막힘」으로 보이게 |
| 2026-12-13 | 지각 제출의 답안 저장 | 공고 2.2절 5번: 지각 제출은 접수하되 0점 | 지각이어도 답안(`qz_responses`)은 저장하고 `is_late = true`, `score = 0`으로 기록함 | 「접수하되」를 답안도 받는 것으로 읽음. 출제자는 응시 목록에서 지각 여부를 봄 |
| 2026-12-13 | `qz_attempt_list` 접근 | DESIGN 5.4절: 그 대회의 출제자만 | 출제자가 아니면 빈 결과가 아니라 `QZ_BLOCKED:그 대회의 출제자만 볼 수 있습니다.`로 막음 | 화면과 REST 시험에서 까닭이 보이도록 |
| 2026-12-13 | 순위표의 같은 순위 정렬 | DESIGN 5.4절: `rank() over (order by score desc, elapsed asc)` | 계획대로이고, 같은 순위 안에서는 표시 이름 순으로 정렬해 응답 순서를 고정함 | 같은 요청이 매번 같은 순서로 나오게 |
| 2026-12-13 | 작업 8 단위 시험 환경 | PLAN 작업 8: jsdom | jsdom 없이 노드의 `EventTarget`과 `localStorage` 대역으로 시험 | 설치돼 있지 않아 의존성을 더하지 않음. 실제 새로 고침은 브라우저에서 확인함(`tests/evidence/20261213-0237-player-flow.md` 3번, 배포 확인) |
| 2026-12-13 | 응시자 구역 파일 | PLAN 작업 8 파일 목록 | `PlayerArea.tsx`를 더함 | 제출하면 화면이 「제출함」 구역으로 바뀌어도 `result`의 「제출: N점」이 남게 상태를 한 컴포넌트에 둠 |
| 2026-12-13 | 응시할 수 없는 때의 `start-attempt` | DESIGN 7장: 응시할 수 없으면 까닭을 글로 보임 | 까닭 글과 함께 단추도 둠. 누르면 DB가 「막힘」을 돌려줌 | DESIGN 7장의 「금지 동작은 누르면 막힘」을 따름 |
| 2026-12-13 | `AttemptPanel.tsx`의 eslint 예외 1곳 | 예외 없음 | `react-hooks/set-state-in-effect`를 그 줄에서만 끔 | localStorage는 서버에서 읽을 수 없어 마운트 뒤 한 번 읽어야 함 |
| 2026-12-13 | Vercel 함수 지역 | 기본값 | `vercel.json`에 `icn1`(서울) | 사례 10 |
| 2026-12-13 | AI 호출 시간 제한 | PLAN 작업 9: `requestDrafts` 기본 시간 제한 20000ms, 라우트 `maxDuration` 30초 | 기본 50000ms(`lib/ai/draft.ts`), `maxDuration` 60초(`app/contests/[id]/page.tsx`)로 올림(83026db) | 설정된 모델(`nvidia/nemotron-3-ultra-550b-a55b:free`)이 20초 안에 답하지 못해 로컬에서 실패함(`tests/evidence/20261213-0304-ai-draft-local.md`). 사용자 지시로 올렸고, 배포 앱에서 26.6초 만에 성공함(`tests/evidence/20261213-0310-ai-draft-deploy.md`) |
