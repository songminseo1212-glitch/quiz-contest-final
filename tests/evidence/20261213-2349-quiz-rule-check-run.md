<!-- 2026-12-13 23:49 KST, 옮겨 씀: 아래 실행 기록은 클로드가 도구 출력에서 손으로 옮겼다. 키와 비밀번호 값은 쓰지 않았다. -->
19bac04 docs: TEST-PLAN 1장과 10장의 어긋남과 실제 파일 이름 정정

# quiz-rule-check 첫 실행 (SKILL.md 절차대로, 전체 범위)

- 실행한 사람: 클로드(메인 세션 「작업 13 최종 점검 계속」). 사용자가 `/quiz-rule-check`를 입력한 것이 아니라, 스킬 도구로 SKILL.md를 불러와 그 절차를 따랐다.
- 기준 문서: `docs/기말 과제 공고 261204.md` 2장(91~473줄)을 처음부터 끝까지 읽었다. 옛 판 261126은 읽지 않았다.
- 파일은 고치지 않았다. DB와 배포 앱에는 읽기 요청(GET, SELECT)만 보냈다. 쓰기 요청이 필요한 시험은 돌리지 않았다.

## 점검한 판

[실행 1] `git log -1 --oneline`
```
19bac04 docs: TEST-PLAN 1장과 10장의 어긋남과 실제 파일 이름 정정
```
[실행 2] `git status --short` (이 파일을 만들기 전)
```
?? report/
```

- Supabase 정책 확인 방법: Supabase MCP(읽기 전용 SQL, [실행 11~13]) 와 `db/migrations/001~007`, `db/schema.sql` 파일. 실제 DB와 `db/schema.sql`의 같음은 개수만 견줬다([실행 15]). 내용 전체 비교는 확인하지 않음.
- 읽은 앱 코드(처음부터 끝까지, `cat -n`): `app/actions/*.ts`, `app/auth/callback/route.ts`, `proxy.ts`, `lib/*.ts`, `lib/supabase/server.ts`, `lib/ai/draft.ts`, `app/page.tsx`, `app/contests/[id]/page.tsx`와 `_components/*.tsx`(8개), `components/*.tsx`(6개), `app/login`, `app/onboarding`, `app/layout.tsx`, `app/not-found.tsx`.
- 읽은 SQL: `db/migrations/001_tables.sql`~`007_approval_invisible_chars.sql` 전부.
- 요약: **지킴 39, 어김 0, 확인하지 않음 13** (2장 규칙 52항목). data-testid 45개: 코드에서 42개를 찾았고 3개(`contest-new`, `my-answers-link`, `leaderboard-link`)는 조건부라 없어도 됨(어김 0).
- 「지킴」 중 「코드」라고 적은 것은 위 파일을 읽은 근거이고, 이번 실행에서 실제 화면이나 요청으로 돌려 보지는 않았다. 「실행」이라고 적은 것만 명령을 돌린 근거다.

## 1. 2장 규칙

| 번호 | 공고 | 규칙 | 판정 | 근거(어떻게 확인했나) |
|---|---|---|---|---|
| R1 | 2.1 | 외부인은 목록, 대회 화면, 순위표만 | 지킴 | 실행: [실행 7] 키만으로 `qz_questions`, `qz_sources`, `qz_responses`, `qz_attempts`, `qz_attempt_items`, `qz_profiles` GET은 모두 HTTP 401, `qz_contests`와 `rpc/qz_leaderboard`, `rpc/qz_contest_summary`는 200 |
| R2 | 2.1 | 역할은 처음 정한 뒤 바꿀 수 없음, `qz_profiles.role` | 확인하지 않음 | 막는 곳: `002_profiles.sql:199-201, 213-218`(이미 있으면 막힘, 갱신 권한 없음 [실행 11]). 실제 요청으로 확인 필요(쓰기) → qa-engineer |
| R3 | 2.1 | 출제자는 자기 대회에 응시 못 함 | 확인하지 않음 | 막는 곳: `005_attempts.sql:22-25`(응시자 역할만). 실제 요청으로 확인 필요(쓰기) |
| R4 | 2.2-1 | 출제자만 개최, 자기 대회 문항만 | 확인하지 않음 | 막는 곳: `003_contests.sql:268-270`, `004_questions.sql:56-82`. 실제 요청으로 확인 필요(쓰기) |
| R5 | 2.2-2 | 승인한 문항만 사용, 모두 초안으로 시작 | 지킴 | 코드: `001_tables.sql:52`(approved 기본 false), `004:166`(고치면 false), `005:37, 61`(승인한 문항만 셈과 응시 문항) |
| R6 | 2.2-3 | 시작, 종료 시각 표시, 시작은 지금 이후, 길이 6분~24시간 | 확인하지 않음 | 표시는 `ContestInfo.tsx:25-28`. 막는 곳: `003:243-248`, `001:32-33`. 잘못된 값을 보내 보는 시험은 쓰기라 안 돌림 |
| R7 | 2.2-3 | 시작과 종료 사이에만 응시 시작 | 확인하지 않음 | 막는 곳: `005:30-35`. 쓰기라 안 돌림 |
| R8 | 2.2-3 | 승인 문항 5~20개일 때만 응시 시작 | 확인하지 않음 | 막는 곳: `005:37-40`. 쓰기라 안 돌림 |
| R9 | 2.2-3 | 시작 뒤 출제자도 못 고침 | 확인하지 않음 | 막는 곳: `004:76-78`(lock_own_contest), `003:307-309`. 쓰기라 안 돌림. 승인 취소 함수는 없음(`[실행 11]` 함수 15개 중 없음) |
| R10 | 2.2-4 | 한 대회 한 번만 응시, 제출 뒤 못 고침 | 확인하지 않음 | 막는 곳: `001:70`(UNIQUE), `005:43-49`, `006:30-32`. 쓰기라 안 돌림 |
| R11 | 2.2-4 | 새로 고침, 재진입에 같은 응시 이어 풂 | 지킴 | 코드: `005:71-103`(저장된 순서로 읽음), `005:131-136`(my_state), `page.tsx:45-47`, `StartAttempt.tsx`는 my_state none일 때만(`PlayerArea.tsx:26`) |
| R12 | 2.2-5 | 제한 5분, 지각은 0점, 접수하고 「지각」 | 지킴 | 코드: `006:68-76`(5 minutes, 지각 0점), `attempts.ts:37`(「지각: …」) |
| R13 | 2.2-5(12/04) | 제한 시간이 지난 뒤 재진입해도 문항과 제출 가능 | 지킴 | 코드: `005:98-103`(시각 조건 없음), `AttemptPanel.tsx:92`(안내만 보임, 문항과 단추는 그대로) |
| R14 | 2.2-5 | 종료 시각 뒤에도 제한 시간 안이면 제출 | 지킴 | 코드: `006:68`은 `started_at + 5분`만 비교, `ends_at` 비교 없음 |
| R15 | 2.2-5 | 시간은 서버 시각 | 지킴 | 코드: `006:68`, `005:30, 33`이 DB `now()`. 브라우저 시계는 남은 시간 표시에만(`AttemptPanel.tsx:29-30`, 값은 DB가 준 deadline과 db_now) |
| R16 | 2.2-6 | 점수=맞힌 수, 동점은 짧은 시간, 초 단위 버림 | 지킴 | 코드: `006:72-75`, `006:162, 169`(floor). 실행: [실행 7] `rpc/qz_leaderboard`가 정수 `rank`, `score`, `elapsed`를 돌려줌 |
| R17 | 2.2-7 | 문항 순서와 선택지 순서를 섞음 | 지킴 | 코드: `005:53-62`(random() 정렬, 응시마다 저장). 섞인 결과가 응시자마다 다른지는 확인하지 않음(쓰기) |
| R18 | 2.2-8 | 화면 이탈 횟수 기록, 출제자와 응시자에게 보임 | 지킴 | 코드: `006:89-110`, `AttemptList.tsx:32`(leave-count), `AttemptPanel.tsx:93`, `page.tsx:98`, `lib/leave.ts`(1회만 셈, 단위 시험 [실행 9] 통과) |
| R19 | 2.3-1 | 정답은 그 대회 출제자만 | 지킴 | 실행: [실행 7] 외부인 `qz_questions` 401. [실행 12] 응시자 계정 흉내(`d111f4bc…`와 `3f8e60d0…`)에서 `qz_questions` 0행, 출제자 계정 흉내(`36ad9f83…`)에서 15행. 코드: `005:88-97`(응시 문항에 정답 열 없음) |
| R20 | 2.3-2 | 제출 뒤 점수는 바로, 맞고 틀림은 공개 뒤 | 확인하지 않음 | 코드: `006:135, 139`(공개 시각 전 정답 null), `MyAnswers.tsx:22`. 공개 전 대회에서 제출한 응시가 지금 없어 확인 못 함. 쓰기 시험 필요 |
| R21 | 2.3-3 | 자기 답안만, 남의 점수는 순위표로만 | 지킴 | 실행: [실행 12] 응시 기록이 없는 응시자 계정 흉내(`3f8e60d0…`)에서 `qz_attempts` 0행, `qz_responses` 0행, `qz_attempt_items` 0행(전체는 응시 3개, 답안 15개 [실행 13]). [실행 7] 외부인 `rpc/qz_my_result`, `rpc/qz_attempt_list` 401 |
| R22 | 2.3-4 | 순위표는 제때 낸 응시만, 이메일 없음 | 지킴 | 실행: [실행 13] 순위표 행 합계 2 = 제때 낸 제출 2(지각 1은 빠짐). [실행 7] 응답 열은 `rank`, `display_name`, `score`, `elapsed`뿐. 코드: `006:153-179` |
| R23 | 2.3-4 | 같은 점수와 시간은 같은 순위, 다음은 건너뜀, 외부인도 봄 | 지킴 | 코드: `006:162`(`rank()`), 외부인 200 [실행 7]. 같은 순위 자료는 지금 DB에 없어 실행으로는 확인하지 않음 |
| R24 | 2.3-5 | 답안, 점수, 역할은 아무도 못 바꿈 | 확인하지 않음 | 실행: [실행 13] 쓰기 권한 조회 결과 `qz_` 테이블의 anon, authenticated에 INSERT, UPDATE, DELETE 없음(null). 함수 경로는 코드로만 읽음(`qz_submit`은 1회, `qz_choose_role`은 1회). 실제 변경 요청은 쓰기라 안 보냄 |
| R25 | 2.4 | 금지 동작은 숨기거나 누르면 「막힘」 | 지킴 | 코드: `StartAttempt.tsx:51`(단추를 두고 누르면 DB 판정), `lib/result.ts:12`(「막힘: …」) |
| R26 | 2.4 | 금지한 요청은 서버나 DB가 막음 | 확인하지 않음 | 근거 항목: R2, R3, R4, R6, R7, R8, R9, R10, R20, R24, R29가 확인하지 않음이라 모두 지킴이 되지 못함. R1, R19, R21은 실행 근거로 지킴 |
| R27 | 2.5-1 | AI가 자료로 초안을 만듦 | 지킴 | 코드: `lib/ai/draft.ts:57-103`(OpenRouter 호출), `questions.ts:101-143`. 실제 호출은 하지 않음(비용, 쓰기) |
| R28 | 2.5-2 | 손으로 넣는 칸, AI 실패 시 알리고 안내 | 지킴 | 코드: `SetterPanel.tsx:197-262`(손으로 넣는 칸), `questions.ts:96, 118`(「실패: …」, 칸 안내), `SetterPanel.tsx:181`(본문 칸으로 포커스). 실제 실패는 안 만들어 봄 |
| R29 | 2.5-3 | 네 조건 어긴 초안은 승인 못 함 | 확인하지 않음 | 막는 곳: `007_approval_invisible_chars.sql:37-60`(최상급+기준, 근거 비어 있음, 근거가 자료에 없음, 출처 비어 있음, 선택지 중복). 승인 요청은 쓰기라 안 돌림 → qa-engineer(이전 시험은 `docs/EVIDENCE.md`에 있고 이번 실행의 근거는 아님) |
| R30 | 2.5-4 | 기준, 근거, 출처, 자료를 DB에 저장 | 지킴 | 코드: `001:39-43, 53-55`. 실행: [실행 11] 열 목록에 `criterion`, `evidence`, `evidence_source`, `qz_sources.body` 있음 |
| R31 | 2.6.1 | 로그인 칸은 첫 화면이나 /login | 지킴 | 코드: `app/page.tsx:49`, `app/login/page.tsx:11`. 실행: [실행 14] 첫 화면에 `login-github` 있음 |
| R32 | 2.6.1 | 목록 `contest-link`, 외부인도 순위표까지 | 지킴 | 코드: `app/page.tsx:38`, `page.tsx:99`. 실행: [실행 14] `contest-link` 3개, [실행 7] 외부인 순위표 200 |
| R33 | 2.6.1(12/04) | 시작 전, 진행 중, 끝난 대회 모두, 개수 제한 없음 | 지킴 | 코드: `app/page.tsx:15-22`(`fetchAllPages`, 쪽 사이 겹침 없음), `lib/fetch-all.ts`. 실행: [실행 9] `fetch-all.test.ts` 통과. 대회 50개 화면 시험은 하지 않음 |
| R34 | 2.6.1 | 문항 넣기, 승인, 응시 시작은 대회 화면, 응시 목록 | 지킴 | 코드: `page.tsx:74-78, 98` |
| R35 | 2.6.2 | `login-github` → 깃허브 인증 → 배포 주소로 복귀 | 확인하지 않음 | 코드: `auth.ts:22-32`, `app/auth/callback/route.ts`. 외부 사이트를 거치는 동작이라 이번에 돌리지 않음(사용자가 한 번 로그인한 기록은 있으나 이번 실행의 근거가 아님) |
| R36 | 2.6.4 | AI 실패 시 result 「실패」 | 지킴 | 코드: `questions.ts:96, 118, 138` |
| R37 | 2.6.5 | `question-approve`는 초안마다 1개, 승인한 문항에는 없음 | 지킴 | 코드: `SetterPanel.tsx:279-296`(초안 카드에만), `303-311`(승인한 문항 카드에는 없음). 승인 취소 단추 없음 |
| R38 | 2.6.6 | `start-attempt`는 새 응시에만 | 지킴 | 코드: `PlayerArea.tsx:26-29`, `StartAttempt.tsx:51` |
| R39 | 2.6.6(12/04) | 문항 전체를 1개 화면에, `answer-choice` 4개는 문항 요소 안 | 지킴 | 코드: `AttemptPanel.tsx:95-115`(`attempt-question` li 안에 `answer-choice`), 「다음」 단추 없음 |
| R40 | 2.6.6 | `result`는 제출, 지각, 막힘, 실패로 시작 | 지킴 | 코드: `attempts.ts:37`(「지각: …」, 「제출: N점」), `result.ts:12`(「막힘: …」), `questions.ts:96`(「실패: …」), `ResultBox.tsx:5` |
| R41 | 2.6.7 | 공개 전 `my-answer-row`에 정답, 맞고 틀림 글 없음 | 지킴 | 코드: `MyAnswers.tsx:17-26`(행 안에 본문, 내가 고른 답, 공개 뒤 정답뿐). 실제 화면으로 확인하지 않음 |
| R42 | 2.6.8 | `rank`, `score`, `elapsed`는 숫자만 | 지킴 | 코드: `Leaderboard.tsx:25-28`(값만). 실행: [실행 7] 응답이 정수 |
| R43 | 2.6.9 | `build-sha`는 7자리, `submitter` 「1947 송민서」, 첫 화면에도 | 지킴 | 실행: [실행 14] 로그인하지 않은 첫 화면에서 `build-sha = 19bac04`(HEAD와 같음), `submitter = 1947 송민서`. 코드: `Footer.tsx:8-10`, `lib/sha.ts` |
| R44 | 2.6.10 | 시각 칸을 한국 시각으로 읽음 | 지킴 | 코드: `lib/kst.ts:7-15`. 실행: [실행 9] `tests/unit/kst.test.ts` 통과. Vercel(UTC)에서 실제 입력은 이번에 안 해 봄 |
| R45 | 2.6.10(12/04) | 자료는 `source-save` 또는 문항 저장 때 함께 저장 | 지킴 | 코드: `SetterPanel.tsx:155-170`, `questions.ts:56-60` |
| R46 | 2.6.10(12/04) | 초안 본문과 `question-approve`가 같은 카드, 본문은 글자 | 지킴 | 코드: `SetterPanel.tsx:319-336`(`<li>` 안 `<p>`에 본문, 단추는 같은 `<li>`) |
| R47 | 2.7.1 | Next.js, Vercel | 지킴 | 실행: [실행 16] `next 16.5.1`, `vercel.json`, [실행 14] 배포 주소가 응답 |
| R48 | 2.7.1 | 키가 브라우저로 안 내려감 | 지킴 | 실행: [실행 3] 환경 변수는 `OPENROUTER_*`(서버 동작 파일뿐)와 `NEXT_PUBLIC_` 3개(URL, publishable 키, 커밋 번호). [실행 4] `use client` 파일에 `process.env` 없음. [실행 8] 비밀 값 모양 0개 파일, [실행 6] 0개 커밋. DB 비밀번호 값 모양은 검색하지 않음, Vercel 환경 변수 화면은 확인하지 않음 |
| R49 | 2.7.1 | 깃허브 로그인과 이메일 로그인 | 지킴 | 코드: `auth.ts:9-32`, `LoginForm.tsx:11-31` |
| R50 | 2.7.2 | `db/schema.sql`에 테이블, 제약, 정책 | 지킴 | 실행: [실행 15] `create table` 7, `create policy` 7, `enable row level security` 7. 실제 DB와 내용 전체 비교는 하지 않음 |
| R51 | 2.7.2 | 테이블 이름 `qz_` | 지킴 | 실행: [실행 11] 이 과제의 테이블 7개가 모두 `qz_`. 같은 프로젝트에 `shop_items`(다른 과제의 테이블)가 있으나 `db/schema.sql`에는 없음([실행 15]) |
| R52 | 2.7.3 | 필수 테이블과 열 이름 그대로 | 지킴 | 실행: [실행 11] 열 목록에 필수 23개가 모두 있음, `role`은 `qz_profiles`. README에 더한 테이블과 열 설명 있음([실행 17]) |

## 2. data-testid

공고 목록 45개를 [실행 10]의 검색 결과와 대조했다.

| 항 | 표지 | 판정 | 근거 |
|---|---|---|---|
| 2.6.2 | login-email | 지킴 | `LoginForm.tsx:17` |
| 2.6.2 | login-password | 지킴 | `LoginForm.tsx:21` |
| 2.6.2 | login-submit | 지킴 | `LoginForm.tsx:23` |
| 2.6.2 | login-github | 지킴 | `LoginForm.tsx:28` |
| 2.6.2 | logout | 지킴 | `Header.tsx:21` |
| 2.6.3 | contest-title | 지킴 | `ContestForm.tsx:27` |
| 2.6.3 | contest-starts | 지킴 | `ContestForm.tsx:34` |
| 2.6.3 | contest-ends | 지킴 | `ContestForm.tsx:44` |
| 2.6.3 | contest-save | 지킴 | `ContestForm.tsx:49` |
| 2.6.3 | contest-new | 지킴 | 조건부: 개최 칸이 첫 화면에 있어(`app/page.tsx:55`) 없어도 됨 |
| 2.6.4 | question-body | 지킴 | `SetterPanel.tsx:201` |
| 2.6.4 | question-choice-1~4 | 지킴 | `SetterPanel.tsx:213`(`question-choice-${i + 1}`, i=0~3) |
| 2.6.4 | question-correct | 지킴 | `SetterPanel.tsx:223` |
| 2.6.4 | question-save | 지킴 | `SetterPanel.tsx:264` |
| 2.6.4 | source-text | 지킴 | `SetterPanel.tsx:156` |
| 2.6.4 | source-save | 지킴 | `SetterPanel.tsx:164` |
| 2.6.4 | ai-draft | 지킴 | `SetterPanel.tsx:173` |
| 2.6.5 | question-criterion | 지킴 | `SetterPanel.tsx:238` |
| 2.6.5 | question-evidence | 지킴 | `SetterPanel.tsx:247` |
| 2.6.5 | question-evidence-source | 지킴 | `SetterPanel.tsx:257` |
| 2.6.5 | question-approve | 지킴 | `SetterPanel.tsx:283` |
| 2.6.6 | contest-link | 지킴 | `app/page.tsx:38` |
| 2.6.6 | start-attempt | 지킴 | `StartAttempt.tsx:51` |
| 2.6.6 | attempt-question | 지킴 | `AttemptPanel.tsx:97` |
| 2.6.6 | answer-choice | 지킴 | `AttemptPanel.tsx:101` |
| 2.6.6 | leave-count | 지킴 | `AttemptList.tsx:32` |
| 2.6.6 | submit-answers | 지킴 | `AttemptPanel.tsx:117` |
| 2.6.6 | result | 지킴 | `ResultBox.tsx:5` |
| 2.6.7 | my-answers | 지킴 | `MyAnswers.tsx:11` |
| 2.6.7 | my-score | 지킴 | `MyAnswers.tsx:13` |
| 2.6.7 | my-answer-row | 지킴 | `MyAnswers.tsx:17` |
| 2.6.7 | my-choice | 지킴 | `MyAnswers.tsx:20` |
| 2.6.7 | correct-choice | 지킴 | `MyAnswers.tsx:24` |
| 2.6.7 | my-answers-link | 지킴 | 조건부: 내 답안이 대회 화면에 있어(`PlayerArea.tsx:30`) 없어도 됨 |
| 2.6.8 | leaderboard-row | 지킴 | `Leaderboard.tsx:24` |
| 2.6.8 | rank | 지킴 | `Leaderboard.tsx:25` |
| 2.6.8 | name | 지킴 | `Leaderboard.tsx:26` |
| 2.6.8 | score | 지킴 | `Leaderboard.tsx:27` |
| 2.6.8 | elapsed | 지킴 | `Leaderboard.tsx:28` |
| 2.6.8 | leaderboard-link | 지킴 | 조건부: 순위표가 대회 화면에 있어(`page.tsx:99`) 없어도 됨 |
| 2.6.9 | build-sha | 지킴 | `Footer.tsx:8`, [실행 14] |
| 2.6.9 | submitter | 지킴 | `Footer.tsx:10`, [실행 14] |

- 공고에 없는 표지(오타 의심): 없음([실행 10]의 이름이 모두 공고 45개 안에 있음).
- 「지킴」은 코드에 표지가 있다는 뜻이다. 화면마다 있어야 할 때(예: 응시 중 화면)에 실제로 보이는지는 이번에 화면으로 확인하지 않음.

## 3. 어김 목록(먼저 고칠 것)

없음(어김 0). 이번 점검에서 규칙 어김의 근거는 찾지 못했다.

## 4. 확인하지 않음 목록과 확인 방법

- R2, R3, R4, R6, R7, R8, R9, R10, R20, R24, R29: 쓰기 요청이 필요해 안 돌림. 코드에서 막는 곳은 위 표의 파일과 줄에 있음. 확인은 qa-engineer로 하거나 `tests/db`, `tests/attacks`의 이전 실행 기록(`docs/EVIDENCE.md`)을 근거로 쓰되, 그 기록은 이번 실행의 근거가 아님.
- R26: 위 항목들이 남아 있어 한꺼번에 지킴이라 할 수 없음.
- R35: 깃허브 인증 화면을 거치는 동작이라 안 돌림.
- 이번에 안 돌린 것 전반: 실제 화면(Playwright), Vercel 환경 변수 화면, 배포 앱에서의 쓰기 동작, 실제 AI 호출.

## 실행 기록 (옮겨 씀)

[실행 3] `grep -rn "process.env" app lib components proxy.ts`
```
app/actions/questions.ts:112:      apiKey: process.env.OPENROUTER_API_KEY ?? '',
app/actions/questions.ts:113:      model: process.env.OPENROUTER_MODEL ?? '',
lib/supabase/server.ts:9:    process.env.NEXT_PUBLIC_SUPABASE_URL!,
lib/supabase/server.ts:10:    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
components/Footer.tsx:8:      <span data-testid="build-sha">{shortSha(process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA)}</span>
proxy.ts:9:    process.env.NEXT_PUBLIC_SUPABASE_URL!,
proxy.ts:10:    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
```
[실행 4] `grep -rln "^'use client'" app lib components`
```
app/contests/[id]/_components/AttemptPanel.tsx
app/contests/[id]/_components/PlayerArea.tsx
app/contests/[id]/_components/SetterPanel.tsx
app/contests/[id]/_components/StartAttempt.tsx
components/ContestForm.tsx
components/LoginForm.tsx
components/RoleForm.tsx
```
[실행 6] `git log --all -G'<비밀 값 모양 3가지>' --oneline | wc -l` → `0`
[실행 8] `git grep -lE '<비밀 값 모양 3가지>'` (제외 없음) → 출력 없음, 종료 코드 1(0개 파일)

[실행 7] 외부인 GET(publishable 키만, 키 값은 쓰지 않음). 응답 앞부분만 옮김
```
GET /qz_questions?select=id,correct_choice&limit=3 -> HTTP 401 | {"code":"42501", ... "Grant the required privileges ..."
GET /qz_sources?select=body&limit=1 -> HTTP 401 | (같은 42501)
GET /qz_responses?select=*&limit=1 -> HTTP 401 | (같은 42501)
GET /qz_attempts?select=*&limit=1 -> HTTP 401 | (같은 42501)
GET /qz_attempt_items?select=*&limit=1 -> HTTP 401 | (같은 42501)
GET /qz_profiles?select=*&limit=1 -> HTTP 401 | (같은 42501)
GET /qz_contests?select=id,title&limit=2 -> HTTP 200 | [{"id":"078dbc8d-…","title":"[시험] 종료 직전 응시"}, …
GET /rpc/qz_leaderboard -> HTTP 200 | [{"rank":1,"display_name":"시험응시자A","score":4,"elapsed":63}]
GET /rpc/qz_contest_summary -> HTTP 200 | [{"title":"[시험] 종료 직전 응시","starts_at":"2026-12-13T05:54:00+00:00", …
GET /rpc/qz_my_result -> HTTP 401 | {"code":"42501", … "permission denied for function qz_my_result"}
GET /rpc/qz_attempt_list -> HTTP 401 | {"code":"42501", … "permission denied for function qz_attempt_list"}
```
[실행 9] `npx vitest run tests/unit`
```
 Test Files  8 passed (8)
      Tests  70 passed (70)
```
[실행 10] `grep -rnoE 'data-testid=…' app components`: 이름 42줄(그중 `question-choice-${i + 1}` 1줄이 4개). 위 표 2의 파일과 줄이 이 출력에서 왔다.

[실행 11] Supabase MCP 읽기 전용 SELECT(`pg_class`, `pg_policies`, `role_table_grants`, `information_schema.columns`, `pg_proc`)
```
RLS: qz_attempt_items, qz_attempts, qz_contests, qz_profiles, qz_questions, qz_responses, qz_sources 모두 rls=true, 정책 1개씩 (shop_items도 rls=true, 정책 4개)
정책(모두 SELECT): qz_contests_select_all(anon, authenticated, true), qz_profiles_select_own, qz_sources_select_setter, qz_questions_select_setter, qz_attempts_select_own_or_setter, qz_attempt_items_select_own, qz_responses_select_own
권한: qz_* 는 authenticated에 SELECT만, qz_contests는 anon에도 SELECT. (shop_items는 anon, authenticated에 INSERT,UPDATE,DELETE,SELECT 권한이 있으나 anon용 정책은 없음)
열(필수 23개 포함): qz_profiles(user_id, display_name, role, created_at), qz_contests(id, setter_id, title, starts_at, ends_at, created_at), qz_questions(id, contest_id, body, choices, correct_choice, approved, criterion, evidence, evidence_source, origin, created_at), qz_attempts(id, contest_id, player_id, started_at, submitted_at, score, is_late, leave_count), qz_responses(attempt_id, question_id, choice), qz_attempt_items(attempt_id, position, question_id, choice_order), qz_sources(contest_id, body, updated_at)
함수 15개(qz_approve_question, qz_attempt_list, qz_attempt_questions, qz_choose_role, qz_contest_summary, qz_create_contest, qz_delete_question, qz_leaderboard, qz_my_result, qz_record_leave, qz_save_question, qz_save_source, qz_start_attempt, qz_submit, qz_update_contest): 모두 SECURITY DEFINER. anon 실행 가능은 qz_contest_summary, qz_leaderboard 둘뿐
```
[실행 12] 역할 흉내(`begin; set local role authenticated; set_config('request.jwt.claims', …)` 뒤 SELECT, 아무것도 쓰지 않음)
```
응시자 d111f4bc… : questions_visible 0, sources_visible 0, attempts_visible 3, others_attempts_visible 0, responses_visible 15, others_profiles_visible 0
응시자 3f8e60d0… : questions_visible 0, attempts_visible 0, responses_visible 0, items_visible 0, profiles_visible 1
출제자 36ad9f83… : questions_visible_to_setter 15, attempts_visible_to_setter 3, responses_visible_to_setter 0
전체(관리자 조회): qz_questions 15, qz_attempts 3, qz_responses 15
```
[실행 13] 읽기 전용 집계
```
submitted 3, late 1, unsubmitted 0, contests 3
write_privs: null   (qz_ 테이블에 anon, authenticated의 INSERT, UPDATE, DELETE 권한 없음)
leaderboard_rows 2, ontime_submitted 2
```
[실행 14] `curl https://quiz-contest-final-eight.vercel.app/` (로그인하지 않음)
```
build-sha = 19bac04
submitter = 1947 송민서
login-github 있음
contest-link 개수 3
HEAD: 19bac04
```
[실행 15] `grep -ci '^create table' db/schema.sql` 등: `create table: 7  create policy: 7  enable row level security: 7  shop_items 언급: 0`
[실행 16] `grep package.json`: `"@supabase/ssr": "^0.12.7"`, `"@supabase/supabase-js": "^2.120.0"`, `"next": "16.5.1"`. `vercel.json`: `{"regions": ["icn1"]}`
[실행 17] `grep README.md`: `qz_sources`, `qz_attempt_items` 행이 구조 설명 표에 있음(58, 59줄)

고칠 항목을 알려 주시면 수정하겠습니다.
