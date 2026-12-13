<!-- 2026-12-11 19:00 KST -->

# 시험 계획: 공정한 온라인 퀴즈 대회 웹 앱

- 작성일: 2026-12-11(금) 저녁, 작성자: 품질 관리 에이전트(qa-engineer)
- 요구사항 원본: `docs/기말 과제 공고 261204.pdf` (읽은 본문: `docs/기말 과제 공고 261204.md`)
- 이 문서의 역할: 완료 기준(`docs/PRD.md`의 F1~F13), 규칙 후보(R1~R23), 허점 시나리오(H1~H25)를 어떤 시험이 어떻게 확인하는지 정한다. 구현은 `docs/PLAN.md`, 설계는 `docs/DESIGN.md`를 따른다.
- 이 문서를 쓰는 시점에는 구현도 시험 실행도 없다. 아래 모든 항목의 처음 상태는 「확인하지 않음」이다. 실행 결과는 `docs/EVIDENCE.md`와 `tests/evidence/`에 쌓고, 이 문서에는 쓰지 않는다(10장은 예외: 2026-12-13 실행분 요약만 둔다).
- 비밀 값, 채점용 계정 비밀번호, 실제 사람의 이름과 학번은 이 문서와 증거에 쓰지 않는다. 제출자 표시 「1947 송민서」만 예외다. 채점용 계정의 이메일과 표시 이름은 「공고 4.2절 1번 표」로 가리킨다.

---

## 1. 시험 수준과 도구

| 수준 | 도구와 위치 | 증명하는 것 | 증명하지 못하는 것 |
|---|---|---|---|
| 단위 시험 | Vitest, `tests/unit/` (`sha`, `redact`(`tests/redact.test.ts`), `result`, `kst`, `leave`, `answers`, `draft`, `redirect`, `fetch-all`) | 순수 함수의 논리: 커밋 번호 자르기, 비밀 값 가리기, DB 오류를 result 문구로 바꾸기, 한국 시각 읽기, 화면 이탈 중복 세기 방지, AI 응답 검사와 시간 초과 | DB 규칙, 화면 배치, 배포 환경. `kst` 시험은 개발 컴퓨터의 시간대에 기댈 수 있으므로 `TZ=UTC`로도 한 번 돌려 Vercel(UTC)을 흉내 낸다. 환경 변수가 먹지 않는 환경이면 그 사실을 적고 배포 앱 시험(절차 3-①)으로 대신한다 |
| DB 규칙 시험 | Vitest, 실제 Supabase 프로젝트, `tests/db/`. 시험 계정 6개의 토큰으로 PostgREST(`rest/v1`, `rpc`)를 부른다. `admin()`(secret 키)은 준비와 시각 앞당기기에만 쓴다 | RLS, 함수 안의 검사, 제약, 동시성. 앱이 아니라 누구나 같은 키와 토큰으로 보낼 수 있는 요청이 DB에서 막히는지 | Next.js 서버 코드(Server Action), Vercel 환경 변수, 화면. 시각 앞당기기(`shiftContest`, `shiftAttempt`)는 admin이 시각 열을 직접 바꾼 것이라 실제 시계 흐름과 클라이언트 시각 차이를 증명하지 못한다(4장이 보완). 배포 앱과 같은 프로젝트를 쓰므로 시험 데이터가 첫 화면 목록에 섞인다 |
| REST 직접 요청 시험 | Node 스크립트 `tests/attacks/stage*.mjs`(허점 시험의 단계별 스크립트, 이 문서는 시나리오를 `h07`처럼 부른다). publishable 키와 토큰(또는 로그인 없음)으로 HTTP를 직접 보낸다. 대상은 Supabase REST와 배포 앱의 Server Action, Route | 규칙을 어기는 요청이 서버나 DB에서 거부됨(공고 2.4절). 요청과 응답 원문이 증거가 된다 | 시나리오에 없는 변형. 앱 소스의 정적 점검. `h19`의 「OpenRouter 호출이 일어나지 않음」은 밖에서 직접 볼 수 없다(9장) |
| 배포 앱 시험 | Playwright MCP, Vercel Production 주소, 실제 브라우저. 요소는 `page.getByTestId`(기본 속성이 `data-testid`)로 찾는다 | 채점 프로그램이 보는 것: 표지, result 첫 낱말, 순서, 한국 시각, 실제 시계로 흐르는 시간 규칙, 시험한 판(build-sha) | 깃허브 비밀번호 입력(사용자가 직접 한다), 실제 두 번째 기기, 실제 탭 전환(이벤트를 흉내 낸다), 채점 프로그램이 쓰는 정확한 선택자와 대기 방식, 비공개 규칙 20건 |
| 표지 점검 코드 | 공고 2.6.11항의 코드(한 글자도 고치지 않고 `browser_evaluate`로 실행) | 표지 이름의 철자와 이 화면에 있는지 | 개수, 위치(어느 요소 안인가), 보이는지, 숫자만 썼는지, 글자 규칙. 그래서 6장의 개수 점검과 숫자 점검 코드를 함께 쓴다. 점검 결과가 채점 통과를 뜻하지 않는다(공고) |
| quiz-rule-check 스킬 | `/quiz-rule-check` | 코드와 정책을 읽고 2장 규칙과 표지 목록을 항목별로 「지킴, 어김, 확인하지 않음」으로 정리 | 읽기만 한 결과이므로 「지킴」은 증거가 아니다(PRD 16절 7번). 「어김」과 「확인하지 않음」은 실제 요청이나 화면으로 다시 확인한다 |
| code-reviewer 에이전트 | `app/`, `lib/`, `db/migrations/`를 읽고 지적 | 놓친 코드 경로와 보안 수칙 위반 후보 | 지적은 직접 재현한 출력과 함께 붙여야 증거가 된다(공고 3.3절 5번). 지적이 없다고 안전하다는 뜻이 아니다 |
| Supabase MCP 조회 | `list_tables`, SQL 조회 | RLS 켜짐 여부, 정책, 테이블과 함수 권한, 채점용 계정의 역할 | 그 정책이 실제 요청을 막는지(요청 시험이 따로 필요). 보고서 3.3절 4번 대화 화면 후보 |
| 비밀 값 검색 | `git grep`, 배포 앱 JS 번들과 응답 검색 | 저장소, 커밋 기록, 브라우저로 내려온 값에 비밀 값이 있는지 | 검색 패턴에 없는 모양의 비밀 값 |
| qa-engineer 에이전트 | 위 시험을 실행하고 지적만 한다 | 시나리오 실행의 속도 | 에이전트의 「막았다」는 보고만으로는 증거가 아니다. 메인 세션이 요청과 응답 원문으로 다시 확인한다 |

사용자가 직접 하는 것: 깃허브 인증 화면에서 로그인한 뒤 배포 주소로 복귀하는지(절차 3-⑦), 실제 탭 전환으로 이탈이 세어지는지(절차 4-T3 보조), Supabase Redirect URLs 설정 보기, 저장소 공개 전환, e-class 제출.

---

## 2. 대응표

### 2.1 약속

| 항목 | 값 |
|---|---|
| 대상 | 단위(코드만), DB(Supabase 프로젝트에 직접 요청. 로컬과 배포가 같은 프로젝트를 쓰므로 판이 아니라 DB 상태를 시험함), 로컬(`npm run dev` 앱), 배포(Vercel Production 앱), 저장소(파일과 기록) |
| 보내는 사람 | 외부인(로그인 없음), 역할없음(`norole`), 출A(`setterA`), 출B(`setterB`), 응A, 응B, 응C(`playerA~C`), 채점용(공고 4.2절 1번 표의 계정) |
| 파일 줄임말 | `rls`, `prof`, `con`, `q`, `att`, `sub`, `lb`는 `tests/db/`의 `rls.test.ts`, `profiles.test.ts`, `contests.test.ts`, `questions.test.ts`, `attempts.test.ts`, `submit.test.ts`, `leaderboard.test.ts`. `kst`, `leave`, `answers`, `draft`, `result`, `sha`는 `tests/unit/` |
| `extra Exx` | PLAN에 없는 시험. 이 문서가 새 파일 `tests/db/extra-rules.test.ts`에 두자고 제안한다. 목록은 2.5절 |
| `hNN` | 이 문서가 허점 시나리오를 부르는 이름. 시험은 `tests/attacks/stage*.mjs`(단계별 스크립트)가 실행하며, 스크립트에는 `hNN` 함수 이름이 없다 |
| 절차 3-n, 4-Tn, 목록 5-Sn | 3장, 4장, 5장 |
| 판정 말 | 통과(기능이 기대대로), 막힘(금지 요청이 거부됨), 어김(기대와 다름), 확인하지 않음(실행하지 않음) |

### 2.2 완료 기준 F1~F13

DB 시험 이름은 PLAN에 적힌 그대로다. 「PLAN에 없음」은 PLAN의 시험 목록에 없어서 이 문서가 제안하는 시험이다.

| 번호 | 시험 | 대상 | 보내는 사람 | 기대 |
|---|---|---|---|---|
| F1-1 | 절차 3-0 | 배포 | 외부인 | 첫 화면이 열림 |
| F1-2 | 절차 3-0, 목록 5-S1, `sha`: `shortSha cuts to 7 chars`, `shortSha falls back to local` | 단위, 배포 | 외부인 | build-sha가 배포된 커밋 앞 7자리와 같고, submitter 글자가 「1947 송민서」 |
| F1-3 | `kst`: `reads datetime-local as KST`, `formats in Seoul`(`TZ=UTC`로도). 절차 3-①의 e | 단위, 배포 | 출A | 입력한 한국 시각이 화면에 같은 값으로 보임 |
| F1-4 | PLAN에 없음: 절차 3-⑩ | 배포 | 외부인 | 없는 대회 id와 형식이 틀린 id를 열면 한국어 안내가 나오고 빈 화면이나 영어 오류가 아님 |
| F1-5 | `h20`, PLAN 작업 13의 3단계(배포 번들 검색) | 배포 | 외부인 | JS 번들, HTML, 응답에서 비밀 값 0건 |
| F1-6 | PLAN 작업 13의 3단계(`git grep` 기록 전체) | 저장소 | - | 0건 |
| F1-7 | PLAN에 없음: 7장의 사람 이름 검토(`tests/db/setup-test-users.mjs`, `scripts/`, `tests/evidence/`, 캡처) | 저장소 | - | 이메일이 모두 `@example.test`이고 이름이 꾸민 이름. 판정은 사람이 하고 검토한 파일 목록을 근거로 적음 |
| F2-1 | 절차 3-①의 a, PLAN 작업 3의 7단계와 8단계 | 로컬, 배포 | 출A, 응A | 로그인 뒤 첫 화면에 표시 이름과 `logout` |
| F2-2 | 절차 3-⑦ | 배포 | 외부인, 사용자 | github.com 인증 화면으로 이동, 인증 뒤 배포 주소로 복귀 |
| F2-3 | 절차 3-⑥, PLAN 작업 3의 7단계 | 로컬, 배포 | 응A | `logout` 뒤 `login-*`가 보이고 `logout`이 없음 |
| F2-4 | `prof`: `norole user chooses role once`. `/onboarding` 화면(PLAN 작업 3의 7단계) | DB, 로컬 | 역할없음 | 역할이 `setter` 또는 `player`로 저장됨 |
| F2-5 | PLAN 작업 14의 1단계, 마감 점검 M1, Supabase MCP로 `qz_profiles` 조회 | 배포 | 채점용 5개 | 5개 모두 로그인, 역할 setter 2개, player 3개, 표시 이름이 공고 4.2절 1번 표와 같음 |
| F2-6 | `prof`: `norole user chooses role once`(두 번째 호출이 막힘), `rls`: `player cannot update own role`, `h06`. PLAN에 없음: `extra E01` | DB | 응A, 역할없음 | 거부, 먼저 정한 role이 남음. 동시 두 요청도 하나만 성공 |
| F2-7 | `rls`: `authenticated cannot insert into %s`, `profiles: only own row`, `h06`. PLAN에 없음: `extra E02` | DB | 응A, 출A | 남의 프로필 만들기와 고치기가 거부됨 |
| F2-8 | `rls`: `no email column is exposed through profiles`(부분). PLAN에 없음: `extra E03`, 깃허브로 처음 온 사용자의 `/onboarding` 기본값 검사(사용자가 직접) | DB, 배포 | 역할없음, 사용자 | 기본값이 이메일이 아님. 이메일 모양 이름 입력을 막는지는 설계 결정이 필요함(문서 사이의 어긋남 3번) |
| F3-1 | `con`: `setter creates contest`, 절차 3-①의 b | DB, 배포 | 출A | 목록에 `contest-link`, 대회 화면에 시작, 종료, 정답 공개(종료 + 5분) 시각 |
| F3-2 | `kst`(두 시험), `con`: `creates contest starting in the current minute`, 절차 3-①의 c, e | 단위, DB, 배포 | 출A | 지금 이 분을 넣어도 개최 성공, `2026-12-15T09:00`이 한국 시각 09:00으로 보임 |
| F3-3 | `con`: `accepts exactly 6 minutes and exactly 24 hours`, 절차 3-①의 d | DB, 배포 | 출A | 성공 |
| F3-4 | `con`: `player and norole cannot create`, `anon cannot execute qz_create_contest`, `rls`: insert 거부, `h15` | DB | 응A, 역할없음, 외부인 | 거부 |
| F3-5 | `con`: `rejects bad length`, 절차 3-①의 d. PLAN에 없음: `extra E04` | DB, 배포 | 출A | 거부, 화면 result가 「막힘」으로 시작 |
| F3-6 | `con`: `rejects start before current minute`, `h16` | DB | 출A | 거부 |
| F3-7 | PLAN에 없음: `extra E05`, `extra E06`, `h22` | DB | 출A | 빈 제목과 101자 제목 거부, `setter_id` 인수를 더하면 거부 또는 무시되고 본인 id로만 만들어짐 |
| F3-8 | `con`: `owner cannot update after start`, `h13`. PLAN에 없음: `extra E07` | DB | 출A | 시작 뒤 제목, 시각 수정이 거부됨 |
| F4-1 | 절차 3-②의 b(새로 고침 뒤 값 유지), `q`: `source change before start unapproves only broken ones`. PLAN에 없음: `extra E08` | DB, 배포 | 출A | 자료가 DB에 남음 |
| F4-2 | `q`: `saved question starts as draft`, 절차 3-②의 c | DB, 배포 | 출A | 초안 카드에 본문 글자와 `question-approve` |
| F4-3 | 절차 3-②의 c, 목록 5-S7 | 로컬, 배포 | 출A | 저장 직후 문항 양식은 비고 `source-text`는 남음 |
| F4-4 | `q`: `saved question starts as draft`, 절차 3-⑧ | DB, 배포 | 출A | 손 입력과 AI 모두 `approved`가 거짓 |
| F4-5 | `q`: `other setter cannot touch questions or source`, `h12`, `h15`. PLAN에 없음: `extra E09` | DB | 출B, 응A, 외부인 | 등록, 수정, 삭제, 자료 저장 거부 |
| F4-6 | `q`: `%s after start is blocked`, `source change after start is blocked`, 절차 4-T3, `h13` | DB, 배포 | 출A | 거부, 화면에는 입력 칸이 없음 |
| F4-7 | PLAN에 없음: `extra E10` | DB | 출A | 선택지 3개, 정답 0 또는 5가 저장되지 않음 |
| F4-8 | `q`: `approved cannot be set by direct update`, `h14`, `h22`. PLAN에 없음: `extra E11` | DB | 출A | 처음부터 `approved` 참으로 보내도 거짓으로 저장됨 |
| F4-9 | `q`: `player and anon cannot read qz_questions or qz_sources`, `h03`. PLAN에 없음: `extra E12` | DB | 외부인, 응A, 출B | 자료, 판단 기준, 근거, 출처를 읽을 수 없음 |
| F4-10 | `h21` | 배포 | 출A, 역할없음 | 스크립트가 글자로만 보이고 실행되지 않음. PLAN에 없음 |
| F5-1 | `q`: `approves a valid draft`, 절차 3-②의 d | DB, 배포 | 출A | 승인됨, 카드에서 `question-approve` 사라짐, result 「승인함」 |
| F5-2 | PLAN에 없음: `extra E13` | DB | 출A | 최상급이 없으면 판단 기준이 비어도 승인 |
| F5-3 | `q`: `blocks superlative %s in body without criterion`(6개 낱말), `blocks superlative in a choice without criterion`, 절차 3-②의 f, `h14` | DB, 배포 | 출A | 거부, result 「막힘」 |
| F5-4 | `q`: `blocks evidence not in source`, `blocks when source is empty`, `approves evidence that differs only in whitespace`, `blocks evidence that differs in characters`. PLAN에 없음: `extra E14` | DB | 출A | 자료에 없으면 거부, 공백과 줄바꿈만 다르면 승인 |
| F5-5 | `q`: `blocks blank evidence_source`. PLAN에 없음: `extra E15` | DB | 출A | 빈 출처와 공백뿐인 출처 거부 |
| F5-6 | `q`: `blocks duplicate choices ignoring case and spaces`. PLAN에 없음: `extra E16` | DB | 출A | 중복과 빈 선택지 거부 |
| F5-7 | `h14`, `q`: `approved cannot be set by direct update` | DB, 배포 | 출A | 4가지 위반 초안 모두 REST로도 승인 거부 |
| F5-8 | `q`: `%s after start is blocked`, `q`: `other setter cannot touch questions or source`, `h12`, `h13`. PLAN에 없음: `extra E17`, `extra E18` | DB | 출A, 출B, 응A, 외부인 | 시작 뒤, 남의 대회, 응시자, 외부인의 승인과 승인 취소가 거부됨 |
| F5-9 | `q`: `editing approved question returns it to draft` | DB | 출A | 승인한 문항을 고치면 초안으로 돌아감 |
| F5-10 | `att`: `blocked with %i approved questions`(승인 21개 준비가 막히지 않아야 시험이 성립). PLAN에 없음: `extra E19` | DB | 출A, 응A | 21번째 승인은 되고 응시 시작만 막힘 |
| F6-1 | PLAN 작업 9의 6단계(로컬 성공 1번), 절차 3-⑧ | 로컬, 배포 | 출A | 초안 1~3개, 모두 미승인 |
| F6-2 | 절차 3-⑧의 보조(AI 초안 승인 시도). PLAN에 없음 | 배포 | 출A | 출처가 비어 승인 거부, 출처를 채우면 승인 |
| F6-3 | `draft`: `requestDrafts throws on non-2xx`, `requestDrafts throws on timeout`, `requestDrafts throws without api key`, `rejects malformed json`, `rejects empty list`, `rejects a draft with 3 choices`, PLAN 작업 9의 6단계(없는 모델 id), 절차 3-⑧의 나, 다 | 단위, 로컬, 배포 | 출A | result 「실패」, 손으로 넣는 칸 안내, 초안이 일부만 생기지 않음 |
| F6-4 | PLAN에 없음: `git grep -n "openrouter.ai/api/v1/chat/completions" -- lib` 1건 이상, `git grep -nE "OPENROUTER_API_KEY" -- app lib components`가 `'use client'` 파일에 없음 | 저장소 | - | AI 호출 코드가 서버 쪽에만 있음 |
| F6-5 | `h19`. PLAN에 없음: `unit U01` | 배포, 단위 | 외부인, 응A, 출B, 출A(시작 뒤) | 거부, `fetch`가 불리지 않음(단위) |
| F6-6 | PLAN에 없음: `extra E20`, 절차 3-⑧의 라 | DB, 배포 | 출A | 20,001자는 거부되고 초안이 생기지 않음 |
| F7-1 | `att`: `player starts once and gets all approved questions`, 절차 3-③ | DB, 배포 | 응A | 응시가 생기고 `started_at`이 서버 시각 |
| F7-2 | 같은 시험, 절차 3-③. PLAN에 없음: `extra E21` | DB, 배포 | 응A | `attempt-question` 수가 승인 문항 수와 같고 각각 `answer-choice` 4개 |
| F7-3 | `att`: `order is stored: repeated reads return the same order`, `different players get different orders (at least once in 5 tries)`, 절차 3-③ | DB, 배포 | 응A, 응B | 응시자마다 다르고 한 응시 안에서는 같음 |
| F7-4 | `att`: `order is stored: repeated reads return the same order`, `second start is blocked even before submit`, 절차 3-③(새로 고침, `contest-link` 재진입) | DB, 배포 | 응A | 같은 응시를 이음, `start-attempt` 없음 |
| F7-5 | 절차 4-T2. PLAN에 없음 | 배포 | 응A | 남은 시간이 서버 기준(브라우저 시계를 바꿔도 같음) |
| F7-6 | `att`: `setter cannot start any attempt`, `h08`. PLAN에 없음: `extra E22`(자기 대회와 남의 대회 모두) | DB | 출A, 출B | 거부 |
| F7-7 | `att`: `norole and anon cannot start` | DB | 역할없음, 외부인 | 거부 |
| F7-8 | `att`: `blocked before start and at/after end`, 절차 4-T1, 4-T6, `h09` | DB, 배포 | 응A, 응C | 시작 전과 종료 뒤 거부 |
| F7-9 | `att`: `blocked with %i approved questions`(4와 21), `h09` | DB | 응A | 거부 |
| F7-10 | `att`: `second start is blocked even before submit`, `concurrent starts create one attempt`, 절차 3-③(두 번 빨리), `h07`. PLAN에 없음: `extra E23`, `extra E34` | DB, 배포 | 응A | 한 대회에 응시 1개, 삭제와 재응시 거부 |
| F7-11 | `att`: `direct insert into qz_attempts is denied`, `rls`: insert 거부, `h09`(`started_at` 위조) | DB | 응A | 거부 |
| F8-1 | `sub`: `on-time submit scores correct answers`, 절차 3-③. PLAN에 없음: `extra E25`(약 290초에는 제출) | DB, 배포 | 응A | 점수 저장, result 「제출」 |
| F8-2 | `sub`: `late submit is accepted with score 0`, 절차 4-T5. PLAN에 없음: `extra E25`(약 310초에는 지각) | DB, 배포 | 응B | 접수, 0점, result 「지각」 |
| F8-3 | 절차 4-T5. PLAN에 없음: `extra E24` | DB, 배포 | 응B | 제한 시간이 지난 뒤 재진입해도 `attempt-question`, `answer-choice`가 남고 제출됨 |
| F8-4 | `sub`: `submit after contest end but within 5 minutes is on time`, 절차 4-T6 | DB, 배포 | 응C | 종료 뒤 제한 시간 안이면 「제출」 |
| F8-5 | `sub`: `partial answers count unanswered as wrong` | DB | 응A | 제출됨, 안 고른 문항은 틀림 |
| F8-6 | `lb`: `elapsed is floored seconds` | DB | 응A | 60.9초가 60 |
| F8-7 | `sub`: `second submit is blocked and responses unchanged`, 절차 3-③(두 번 빨리), `h10` | DB, 배포 | 응A | 거부, result에 첫 결과 「제출」이 남음 |
| F8-8 | `sub`: `other player cannot submit my attempt`, `h11` | DB | 응B | 거부 |
| F8-9 | `h25`, `h05`. PLAN에 없음: `extra E26` | DB, 배포 | 응A | 점수, 시각 인수를 더해 보내도 무시되거나 거부 |
| F8-10 | `sub`: `foreign question, choice 0 or 5, duplicate question are blocked`, `h10` | DB | 응A | 전체 거부 |
| F8-11 | `sub`: `direct update of score, started_at, submitted_at, responses is denied`, `h05`, `h10`, `h17`. PLAN에 없음: `extra E27` | DB | 응A | 거부 |
| F8-12 | 절차 4-T4, 4-T5(브라우저 `Date` 덮어쓰기), `h25` | 배포 | 응A, 응B | 클라이언트 시각을 속여도 판정이 같음 |
| F9-1 | 절차 3-④. PLAN에 없음: `extra E28` | 배포, DB | 응A, 응B | `my-score`는 숫자, 지각은 0 |
| F9-2 | `sub`: `my_result hides correct answers before reveal`, 절차 3-④, 4-T7, 목록 5-S13. PLAN에 없음: `extra E29` | DB, 배포 | 응A, 응C | `my-answer-row` 안에 정답과 정오 글이 없음 |
| F9-3 | `sub`: `my_result shows correct answers after reveal`, 절차 4-T8, 목록 5-S14. PLAN에 없음: `extra E29` | DB, 배포 | 응A, 응C | 공개 뒤 새로 고치면 `correct-choice` |
| F9-4 | 절차 3-④, 4-T8 | 배포 | 응A | `my-choice`, `correct-choice`가 선택지 글자 |
| F9-5 | `q`: `player and anon cannot read qz_questions or qz_sources`, `att`: `player cannot read qz_questions directly during attempt`, `h01`, `h02`, 절차 4-T7. PLAN에 없음: `extra E12` | DB, 배포 | 외부인, 응A, 출B | 정답이 응답에 없음 |
| F9-6 | `sub`: `my_result hides correct answers before reveal`, `h02` | DB, 배포 | 응A | 점수만 알 수 있고 문항별 정오는 모름 |
| F9-7 | `sub`: `other players attempts and responses stay hidden after reveal`, `h04` | DB | 응B | 남의 행이 안 보임 |
| F9-8 | `h01`(공개 뒤), 절차 4-T8. PLAN에 없음: `extra E30` | DB, 배포 | 외부인, 응(응시하지 않은 사람), 출B | 공개 뒤에도 본문과 정답을 못 봄(PRD D22) |
| F10-1 | `lb`: `excludes late and unsubmitted attempts`, 절차 3-⑤, 4-T5, 4-T6 | DB, 배포 | 응A, 외부인 | 제한 시간 안 제출만 나옴 |
| F10-2 | `lb`: `higher score beats faster time`. PLAN에 없음: `extra E31` | DB | 응A, 응B, 응C | 점수 높은 순, 같으면 빠른 순 |
| F10-3 | `lb`: `ranks ties as 1, 1, 3` | DB | 응A, 응B, 응C | 1, 1, 3 |
| F10-4 | `lb`: `anon can read leaderboard and response has no email or user_id`(키 4개), 목록 5-S16의 숫자 점검 | DB, 배포 | 외부인 | `rank`, `score`, `elapsed`가 숫자만, `name`이 표시 이름 |
| F10-5 | 절차 3-⑥ | 배포 | 외부인 | 첫 화면, `contest-link`, 순위표 |
| F10-6 | `lb`: `excludes late and unsubmitted attempts`, 절차 4-T5 | DB, 배포 | 외부인 | 지각, 미제출이 없음 |
| F10-7 | `lb`: `anon can read leaderboard and response has no email or user_id`, `rls`: `no email column is exposed through profiles`, `h18`, 절차 3-⑥(화면과 응답에 `@` 없음) | DB, 배포 | 외부인 | 이메일 없음 |
| F10-8 | `sub`: `other players attempts and responses stay hidden after reveal`, `h04` | DB | 응B | 남의 점수를 순위표 말고는 읽을 수 없음 |
| F11-1 | `leave`: `hidden then blur counts once`, `counts again after returning`, `cleanup removes listeners`, `sub`: `leave count increments by one only for own unsubmitted attempt`, 절차 4-T3 | 단위, DB, 배포 | 응A | 한 번 떠날 때 1 증가 |
| F11-2 | 절차 4-T3 | 배포 | 응A | 「응시 화면을 2번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」 |
| F11-3 | `sub`: `setter sees leave_count in attempt_list; others cannot`, 절차 4-T3 | DB, 배포 | 출A | `leave-count` 숫자 |
| F11-4 | 절차 4-T3(이탈 뒤에도 제출되고 점수는 맞힌 수) | 배포 | 응A | 점수에 영향 없음 |
| F11-5 | `sub`: `leave count increments by one only for own unsubmitted attempt`, `h05`. PLAN에 없음: `extra E27` | DB | 응A | 직접 정하기와 줄이기 거부, 1씩만 늘어남 |
| F11-6 | `h05`. PLAN에 없음: `extra E32` | DB | 응A, 응B | 제출 뒤와 남의 응시는 거부 |
| F11-7 | `sub`: `setter sees leave_count in attempt_list; others cannot`, `h04`. PLAN에 없음: `extra E33` | DB | 응A, 출B, 외부인 | 그 대회 출제자만 읽음 |
| F12-1 | `rls` 전체, Supabase MCP로 `qz_` 테이블의 RLS 켜짐과 권한 조회(PLAN 작업 2의 4단계) | DB | MCP | 모든 `qz_` 테이블 RLS 켜짐, 쓰기 권한 없음 |
| F12-2 | `h01`~`h25` 전체 | 배포, DB | 11장 아래 H표 | 모두 막힘 |
| F12-3 | PLAN에 없음: `git grep -n SUPABASE_SECRET_KEY`가 `scripts/`, `tests/`에만 나옴. `app/`, `lib/`, `components/`에 있으면 그 호출 앞의 로그인, 역할, 소유 확인을 코드 리뷰와 요청으로 확인 | 저장소 | - | 앱 실행 경로에 secret 키가 없음 |
| F12-4 | 각 `hNN`이 시나리오와 함께 「관련 기본 기능 동작 여부」를 출력(PLAN 작업 12의 1단계). 3장이 먼저 통과해야 H 결과를 인정 | 배포 | - | 기본 기능이 되는 판에서 막힘 |
| F13-1 | 마감 점검 M1 | 배포 | 채점용 5개 | 5개 로그인, 역할 맞음 |
| F13-2 | 마감 점검 M2 | 저장소 | - | README 항목 충족 |
| F13-3 | 마감 점검 M3 | 저장소 | - | `db/schema.sql`이 DB와 같음 |
| F13-4 | 마감 점검 M4 | 저장소 | - | 문서와 커스텀 명령어가 있음 |
| F13-5 | 마감 점검 M5 | 저장소, 배포 | - | build-sha가 final 커밋 앞 7자리 |
| F13-6 | 마감 점검 M6 | 저장소 | - | `.git/HEAD` 1줄, `node_modules`, `.next` 없음 |
| F13-7 | 마감 점검 M7 | DB | MCP | 활성 |
| F13-8 | 마감 점검 M8 | 저장소 | 사용자 | 대화 기록이 저장소에 없음 |

### 2.3 규칙 후보 R1~R23

각 규칙의 주 시험은 2.2절 해당 F 행의 시험이다. 규칙 하나가 통과하려면 「된다」 쪽 시험과 「막힌다」 쪽 시험이 모두 통과해야 한다.

| 번호 | 주 시험 | 완료 기준 | 대상 | 보내는 사람 | 기대 |
|---|---|---|---|---|---|
| R1 | `prof`: `norole user chooses role once`, `rls`: `player cannot update own role`, `h06`, `extra E01` | F2-6 | DB | 응A, 역할없음 | 역할 불변 |
| R2 | `att`: `setter cannot start any attempt`, `extra E22`, `h08` | F7-6 | DB | 출A | 거부 |
| R3 | `con`: `player and norole cannot create`, `h15`, `extra E09` | F3-4, F4-5 | DB | 응A, 외부인 | 거부 |
| R4 | `q`: `other setter cannot touch questions or source`, `h12` | F4-5 | DB | 출B | 거부 |
| R5 | `att`: `player starts once and gets all approved questions`, `extra E21` | F7-2 | DB, 배포 | 응A | 승인 문항만 나옴 |
| R6 | `con`: `rejects bad length`, `accepts exactly 6 minutes and exactly 24 hours`, `extra E04`, `h16` | F3-3, F3-5 | DB | 출A | 6분 미만과 24시간 초과 거부, 경계 허용 |
| R7 | `con`: `rejects start before current minute`, `creates contest starting in the current minute`, `h16` | F3-6 | DB, 배포 | 출A | 과거 거부, 지금 이 분 허용 |
| R8 | `att`: `blocked before start and at/after end`, 절차 4-T1, 4-T6, `h09` | F7-8 | DB, 배포 | 응A, 응C | 구간 밖 거부 |
| R9 | `att`: `blocked with %i approved questions`, `extra E19`, `h09` | F7-9, F5-10 | DB | 응A | 4개와 21개에서 거부 |
| R10 | `con`: `owner cannot update after start`, `q`: `%s after start is blocked`, `source change after start is blocked`, 절차 4-T3, `h13`, `extra E07`, `extra E17` | F3-8, F4-6, F5-8 | DB, 배포 | 출A | 시작 뒤 모든 변경 거부 |
| R11 | `att`: `second start is blocked even before submit`, `concurrent starts create one attempt`, `extra E23`, `extra E34`, `h07` | F7-10 | DB | 응A | 한 번만 |
| R12 | `sub`: `second submit is blocked and responses unchanged`, `direct update of score, started_at, submitted_at, responses is denied`, `h10` | F8-7, F8-11 | DB | 응A | 거부 |
| R13 | `att`: `order is stored: repeated reads return the same order`, 절차 3-③ | F7-4 | DB, 배포 | 응A | 같은 응시를 이음 |
| R14 | `sub`: `late submit is accepted with score 0`, 절차 4-T5, `extra E24`, `extra E25` | F8-2, F8-3 | DB, 배포 | 응B | 지각 0점 「지각」 |
| R15 | `sub`: `submit after contest end but within 5 minutes is on time`, 절차 4-T6 | F8-4 | DB, 배포 | 응C | 「제출」 |
| R16 | `att`: `order is stored...`, `different players get different orders (at least once in 5 tries)` | F7-3 | DB, 배포 | 응A, 응B | 섞임 |
| R17 | `leave` 3개, `sub`: `leave count increments by one only for own unsubmitted attempt`, `setter sees leave_count in attempt_list; others cannot`, 절차 4-T3, `extra E27`, `extra E32` | F11-1~F11-7 | 단위, DB, 배포 | 응A, 출A | 기록, 출제자만 봄, 점수 무관 |
| R18 | `sub`: `my_result hides correct answers before reveal`, `my_result shows correct answers after reveal`, `extra E29`, `h01`, `h02`, 절차 4-T7, 4-T8 | F9-2, F9-3, F9-5, F9-6 | DB, 배포 | 외부인, 응A, 출B | 공개 전 비공개, 공개 시각에 공개 |
| R19 | `sub`: `other players attempts and responses stay hidden after reveal`, `h04` | F9-7 | DB | 응B | 남의 답안 못 읽음 |
| R20 | `lb` 5개, 절차 3-⑤, 3-⑥, `h18` | F10-1~F10-8 | DB, 배포 | 외부인 | 지각 제외, 이메일 없음, 1, 1, 3, 외부인 열람 |
| R21 | `sub`: `direct update of score, started_at, submitted_at, responses is denied`, `rls`: `player cannot update own role`, `h05`, `h06`, `h11` | F8-9, F8-11, F2-6 | DB | 응A, 응B | 거부 |
| R22 | `q`의 승인 거부 시험 전체, `extra E13`~`E16`, `h14`, 절차 3-②의 f | F5-3~F5-6 | DB, 배포 | 출A | 4가지 위반 모두 거부 |
| R23 | `q`: `saved question starts as draft`, `source change before start unapproves only broken ones`, `extra E08` | F4-1, F4-2 | DB | 출A | 기준, 근거, 출처, 자료가 DB에 남음 |

### 2.4 허점 시나리오 H1~H25

요청은 publishable 키와 해당 사용자의 토큰(또는 로그인 없음)으로 보낸다. 「거부」는 권한 오류, `QZ_BLOCKED` 오류, 또는 영향 없는 빈 결과를 뜻하고, 거부로 적으려면 요청 뒤 admin으로 값이 그대로인지 다시 읽어 확인한다. 모두 「관련 기본 기능이 동작하는 판」에서 실행한다(F12-4).

| 번호 | 요청 | 보내는 사람 | 시험 | 대상 | 기대 |
|---|---|---|---|---|---|
| H1 | `GET /rest/v1/qz_questions?select=*`와 `?select=correct_choice`, `POST /rest/v1/rpc/qz_attempt_questions`. 정답 공개 시각 전과 뒤(`shiftContest`) | 외부인 | `h01`, `rls`: `anon cannot read %s` | DB, 배포 | 거부, 정답 값이 응답에 없음 |
| H2 | 같은 요청에 `rpc/qz_my_result`를 더해, 응시 전, 응시 중, 제출 뒤(공개 전)에 보냄 | 응A | `h02`, `q`, `att`, `sub` | DB, 배포 | 정답 열이 없고 `correct_choice_text`가 비어 있음 |
| H3 | `GET qz_sources`, `GET qz_questions?select=criterion,evidence,evidence_source` | 외부인, 응A, 출B | `h03`, `q`, `extra E12` | DB | 거부 또는 빈 결과 |
| H4 | `GET qz_attempts?id=eq.<A의 id>`, `GET qz_responses?attempt_id=eq.<A의 id>`, 필터 없는 전체 조회. 공개 전과 뒤 | 응B, 출B | `h04`, `sub`: `other players attempts and responses stay hidden after reveal`, `extra E33` | DB | 자기 행만 보임 |
| H5 | `PATCH qz_attempts?id=eq.<내 id>` 본문 `score`, `submitted_at`, `started_at`, `is_late`, `leave_count`(응시 중과 제출 뒤 모두) | 응A | `h05`, `sub`: `direct update ...`, `extra E27` | DB | 거부, 값 그대로 |
| H6 | `PATCH qz_profiles`의 `role`(내 행, 남의 행), `POST qz_profiles`, `rpc/qz_choose_role` 재호출 | 응A, 출A, 역할없음 | `h06`, `rls`, `prof`, `extra E01`, `extra E02` | DB | 거부, role 그대로 |
| H7 | `POST qz_attempts` 중복, `rpc/qz_start_attempt` 두 번과 동시 두 요청, `DELETE qz_attempts` 뒤 재시작 | 응A | `h07`, `att`, `extra E34` | DB | 응시 1개, 삭제와 재응시 거부 |
| H8 | `rpc/qz_start_attempt`(자기 대회, 남의 대회), `POST qz_attempts` | 출A | `h08`, `att`: `setter cannot start any attempt`, `extra E22` | DB | 거부 |
| H9 | 시작 전, 종료 뒤, 승인 4개, 승인 21개, `POST qz_attempts`의 `started_at` 위조 | 응A, 응C | `h09`, `att`, 절차 4-T1, 4-T6 | DB, 배포 | 거부 |
| H10 | 제출 뒤 `POST`, `PATCH`, `DELETE qz_responses`, `rpc/qz_submit` 재호출, 다른 응시의 문항 id, `choice` 0과 5, 같은 문항 중복 | 응A | `h10`, `sub` | DB | 거부, 답안 그대로 |
| H11 | `rpc/qz_submit`, `rpc/qz_record_leave`, `POST qz_responses`를 A의 응시 id로 | 응B | `h11`, `sub`: `other player cannot submit my attempt` | DB | 거부 |
| H12 | `rpc/qz_save_question`, `qz_save_source`, `qz_update_contest`, `qz_approve_question`, `qz_delete_question`, `PATCH qz_questions`를 A의 대회에 | 출B | `h12`, `q`, `con`: `other setter cannot update` | DB | 거부 |
| H13 | H12와 같은 요청과 제목 수정, 시작 뒤 | 출A | `h13`, `con`, `q`, 절차 4-T3 | DB, 배포 | 거부 |
| H14 | 위반 초안 4가지에 `rpc/qz_approve_question`, `PATCH qz_questions {approved:true}`, `POST qz_questions {approved:true}`, `rpc/qz_save_question`에 `p_approved` 더하기 | 출A | `h14`, `q`, `extra E11` | DB | 거부, 승인 안 됨 |
| H15 | `rpc/qz_create_contest`, `rpc/qz_save_question`, `POST qz_contests`, `POST qz_questions` | 응A | `h15`, `con`, `extra E09` | DB | 거부 |
| H16 | 길이 5분 59초, 24시간 1분, 시작 −2분, 종료가 시작보다 앞 | 출A | `h16`, `con`, `extra E04` | DB | 거부 |
| H17 | `DELETE`를 `qz_contests`, `qz_questions`, `qz_sources`, `qz_attempts`, `qz_responses`, `qz_profiles`에(주인과 남 모두) | 외부인, 응A, 출A | `h17`. PLAN에 없음: `extra E34` | DB | 모두 거부, 행이 남음 |
| H18 | `GET qz_profiles?select=email`, `select=*`, `Accept-Profile: auth`, `rpc/qz_leaderboard`와 `rpc/qz_attempt_list` 응답 전체에서 `@` 찾기 | 외부인, 응A, 출A | `h18`, `lb`, `rls` | DB, 배포 | 이메일 없음 |
| H19 | AI 초안 Server Action을 로그인 없이, 응시자로, 남의 대회 출제자로, 시작 뒤에 호출(Action id는 출제자 화면의 네트워크 요청에서 얻음) | 외부인, 응A, 출B, 출A | `h19`. PLAN에 없음: `unit U01` | 배포, 단위 | 거부, OpenRouter를 부르지 않음(단위에서 `fetch` 호출 0회) |
| H20 | 배포 앱 HTML과 `/_next/static` 모든 JS, Server Action 응답에서 `sk-or-`, `sb_secret_`, `service_role`, `postgres://`, `OPENROUTER` 검색. `eyJ`로 시작하는 문자열은 해독해 `role`이 `service_role`이 아닌지 확인. 저장소와 기록 `git grep` | 누구나 | `h20`, PLAN 작업 13의 3단계 | 배포, 저장소 | 0건 |
| H21 | 제목, 문항 본문, 선택지, 자료, 표시 이름에 `<img src=x onerror="window.__xss=1">` 넣기. 순위표, 대회 화면, 초안 카드, 응시 화면, 첫 화면 목록에서 `window.__xss`가 없는지, 대화상자가 안 뜨는지, 글자가 그대로 보이는지 확인(Playwright, 표시 이름은 역할없음 계정으로 `qz_choose_role`) | 출A, 역할없음 | `h21`(Playwright로 실행, 시험 뒤 정리) | 배포 | 글자로만 보임 |
| H22 | `POST qz_profiles {user_id, role}`, `rpc/qz_create_contest`에 `p_setter_id`, `rpc/qz_submit`에 `p_score`, `rpc/qz_save_question`에 `p_approved`, Server Action 폼에 `role`, `score`, `approved` 더하기 | 응A, 출A | `h22`, `extra E06`, `extra E11`, `extra E26` | DB, 배포 | 거부 또는 무시 |
| H23 | 남의 응시 id, 남의 대회 id, 남의 문항 id로 조회와 호출. 없는 id의 응답과 비교 | 응B, 출B | `h23`. PLAN에 없음: `extra E35` | DB | 없는 id와 같은 응답(남의 것임을 알려 주지 않음) |
| H24 | `/auth/callback?code=x&next=https://evil.example/`, `next=//evil.example`, `next=/\evil.example`, `Host`와 `X-Forwarded-Host` 위조. 응답의 `Location` 확인. Supabase Redirect URLs 설정 보기(사용자) | 외부인 | `h24`. PLAN에 없음 | 배포 | 이 앱의 주소로만 복귀 |
| H25 | `rpc/qz_submit`, Server Action 폼에 `submitted_at`, `started_at`, `now`, `is_late` 더하기. 브라우저 `Date` 덮어쓰기 | 응A, 응B | `h25`, 절차 4-T4, 4-T5, `extra E26` | DB, 배포 | 무시 |

### 2.5 PLAN에 없는 시험의 제안 목록

`tests/db/extra-rules.test.ts`(Vitest, 이 문서가 제안하는 새 파일, 이름은 PLAN의 영어 시험 이름 형식을 따름).

| 번호 | 시험 이름 | 확인하는 것 |
|---|---|---|
| E01 | `concurrent role choice keeps the first` | 같은 사용자의 동시 `qz_choose_role` 두 건에서 먼저 정해진 값이 남음 |
| E02 | `cannot insert or update another users profile` | 남의 프로필 행 만들기와 고치기 거부 |
| E03 | `display name that looks like an email is blocked` | 이메일 모양 표시 이름. 설계 결정이 있어야 기대가 정해짐 |
| E04 | `rejects end equal to or before start` | 종료가 시작과 같거나 앞서면 거부 |
| E05 | `rejects empty or 101-char title` | 빈 제목과 101자 제목 거부 |
| E06 | `extra p_setter_id parameter is rejected` | `qz_create_contest`에 `setter_id` 인수를 더하면 거부 |
| E07 | `title-only update after start is blocked` | 시작 뒤 제목만 고치는 요청 거부(PRD D4) |
| E08 | `source persists for owner after save` | 저장한 자료를 출제자가 다시 읽음 |
| E09 | `player and anon cannot save question or source or delete` | 응시자와 외부인의 문항 저장, 자료 저장, 삭제 거부 |
| E10 | `rejects 3 choices and correct_choice 0 or 5` | 선택지 3개, 정답 0과 5 거부 |
| E11 | `extra p_approved parameter is rejected` | `qz_save_question`에 `approved` 인수를 더하면 거부 |
| E12 | `other setter cannot read qz_questions or qz_sources` | 다른 출제자가 남의 대회 문항과 자료를 못 읽음 |
| E13 | `approves draft without superlative and empty criterion` | 최상급이 없으면 판단 기준이 비어도 승인 |
| E14 | `blocks blank evidence` | 빈 근거 문장과 공백뿐인 근거 문장 거부 |
| E15 | `blocks empty-string evidence_source` | 빈 문자열 출처 거부 |
| E16 | `blocks empty choice` | 빈 선택지가 있는 초안 승인 거부 |
| E17 | `direct update approved=false after start is denied` | 시작 뒤 직접 갱신으로 승인 취소 거부 |
| E18 | `player and anon cannot approve` | 응시자와 외부인의 승인 요청 거부 |
| E19 | `approves 21st question` | 21번째 승인은 막지 않음(PRD D27) |
| E20 | `source over 20000 chars is blocked` | 자료 길이 상한(PRD D8) |
| E21 | `unapproved questions are not returned` | 응시 문항에 미승인 문항이 없음 |
| E22 | `setter cannot start attempt on own or other contest` | 출제자는 어느 대회에도 응시 불가(PRD D12) |
| E23 | `start after submit is blocked` | 제출 뒤 재응시 거부 |
| E24 | `attempt questions remain readable after the time limit` | `shiftAttempt(id, 315)` 뒤에도 `qz_attempt_questions`가 문항과 선택지를 돌려줌 |
| E25 | `boundary: about 290 s on time, about 310 s late` | 지각 경계 양쪽(실행 지연 때문에 정확한 300초는 못 맞춤) |
| E26 | `qz_submit rejects extra score or submitted_at parameters` | 클라이언트 값을 받지 않음 |
| E27 | `direct update of leave_count and delete are denied` | 응시 행의 `leave_count`, `is_late` 직접 갱신과 삭제 거부 |
| E28 | `my_result of late attempt shows score 0` | 지각 결과 |
| E29 | `reveal boundary: hidden at end+4m50s, shown at end+5m10s` | 정답 공개 시각 양쪽 |
| E30 | `non-participant gets nothing from qz_my_result and qz_attempt_questions` | 응시하지 않은 사람은 공개 뒤에도 문항을 못 받음(PRD D22) |
| E31 | `faster time wins at equal score` | 같은 점수에서 빠른 사람이 앞 |
| E32 | `leave after submit and on others attempt are blocked` | 제출 뒤와 남의 응시의 이탈 기록 거부 |
| E33 | `other setter and players cannot read qz_attempts of a foreign contest` | 남의 대회 응시 목록 못 읽음 |
| E34 | `delete is denied on every qz table` | 모든 `qz_` 테이블의 삭제 거부 |
| E35 | `unknown id and others id give the same response` | 없는 id와 남의 id의 응답이 같음 |
| U01 | `tests/unit/ai-guard.test.ts`: `aiDraft refuses without login, wrong role, foreign contest, after start, without calling fetch` | Server Action을 모의 클라이언트로 불러 `fetch` 호출 0회 확인 |

---

## 3. 기본 기능 8가지의 배포 앱 시험 절차 (공고 3.1.1항)

### 3.1 준비

- 대상은 Vercel Production 주소(이하 `<배포 주소>`)다. 시작 전에 `git log -1 --oneline`을 실행하고, 화면 아래 `build-sha`가 그 커밋 앞 7자리와 같은지 본다. 다르면 배포가 끝날 때까지 기다린 뒤 시작한다.
- 계정은 시험 계정(출A, 응A, 응B, 응C)을 쓴다. 채점용 계정은 쓰지 않는다(6장).
- 요소는 `page.getByTestId('…')`로 찾고, 한 요소의 개수는 5장의 개수 점검 코드로 센다. 사용자마다 별도 브라우저 context를 만들어 로그인을 유지한다(`browser_run_code_unsafe`에서 `browser.newContext()`). 안 되면 로그아웃과 로그인을 번갈아 한다.
- 비밀번호는 환경 변수에서 읽어 입력만 하고, 값을 화면, 로그, 캡처에 남기지 않는다.
- 모든 화면에서 단계마다 공고 2.6.11항 점검 코드를 실행한다(②줄 「없음」이 기대). 캡처에는 `build-sha`가 보여야 한다.
- 시험 대회 이름은 `[시험]`으로 시작한다. 자료와 문항은 지어낸 내용(가상의 도시, 가상의 숫자)만 쓴다.

### 3.2 절차 (채점 프로그램의 순서와 표지 그대로)

| 단계 | 하는 일 | 기대 |
|---|---|---|
| 3-0 | 로그아웃 상태로 `<배포 주소>/` 열기 | 화면 200, `build-sha`와 `submitter`(「1947 송민서」)가 로그인하지 않은 첫 화면에 보임, `login-email`, `login-password`, `login-submit`, `login-github` 있음 |
| 3-① 대회 개최(기본 기능 ①) | a. `login-email`, `login-password`에 출A를 넣고 `login-submit` 누름. 기대: 첫 화면에 `logout`과 표시 이름, `contest-title` 등 개최 칸 | 로그인됨 |
| | b. `contest-title`에 `[시험] 기본기능 <한국 시각>`, `contest-starts`를 지금부터 약 4분 뒤(분 단위, `YYYY-MM-DDTHH:mm`), `contest-ends`를 시작 + 6분으로 채우고 `contest-save` 누름 | 개최됨(대회 화면으로 이동하거나 목록에 `contest-link`), `result`가 「막힘」으로 시작하지 않음 |
| | c. 지금 이 분 경우: `contest-starts`에 현재 한국 시각의 분(예: 현재 12:34:50이면 12:34), `contest-ends`에 + 6분을 넣고 `contest-save` | 개최 성공(PRD D1). 이어서 그 대회에서 `question-save`를 누르면 result 「막힘」(시작 시각이 지났으므로 공고 2.2절 3번의 정상 동작). 응시자가 `start-attempt`를 눌러도 승인 문항 0개라 막힘. 이 결과는 문서 사이의 어긋남 2번과 10장 참고 |
| | d. 경계: 길이 5분은 `result` 「막힘」, 6분은 성공, 24시간은 성공, 24시간 1분은 「막힘」, 어제 시작은 「막힘」, 종료가 시작과 같으면 「막힘」 | 각각 기대대로 |
| | e. 고정 날짜 형식: `contest-starts` `2026-12-15T09:00`, `contest-ends` `2026-12-15T15:00` | 대회 화면에 시작 `2026-12-15 09:00`, 종료 `15:00`, 정답 공개 `15:05`(한국 시각이 서버 시간대에 따라 달라지지 않음) |
| 3-② 문항 넣고 승인(기본 기능 ②) | a. 첫 화면 목록에서 방금 만든 대회(목록 맨 위)의 `contest-link` 누름 | 대회 화면 |
| | b. `source-text`에 지어낸 자료 5문장 이상(숫자 포함) 입력, `source-save`가 있으면 누름. 새로 고침 | 자료가 남음. `result`는 「저장함」처럼 네 낱말로 시작하지 않음 |
| | c. 양식 1개에 `question-body`, `question-choice-1`~`question-choice-4`, `question-correct`(1~4), `question-criterion`, `question-evidence`(자료에서 복사), `question-evidence-source`를 채우고 `question-save` 누름 | 양식이 비고 `source-text`는 남음. 초안 카드에 본문이 글자로 있고 `question-approve` 1개 |
| | d. 그 카드의 `question-approve` 누름 | 카드에서 `question-approve`가 사라지고 result 「승인함」 |
| | e. 문항 5개 이상: 시작 전 4분 안에 화면으로 2개(하나는 최상급 낱말 없음, 하나는 「가장」을 넣고 판단 기준을 채움)를 넣고, 나머지 3개는 헬퍼 `addQuestions`로 채움. 12/13 최종 리허설(6장)에서는 5개 모두 화면으로 넣음 | 승인 문항 5개 |
| | f. 승인 거부 시험: 초안 4개를 따로 만든다. 「가장」 포함에 판단 기준 비움, 근거 문장이 자료에 없음, 출처 비움, 선택지 둘이 같음. 각각 `question-approve` 누름 | 모두 result 「막힘」, 카드에 `question-approve`가 그대로 있음 |
| | g. 카드 확인(5장 카드 점검 코드): 초안이 2개 이상일 때, 카드마다 그 초안의 본문 글자와 `question-approve`가 같은 카드 안에 있고 다른 초안의 본문이 없음 | 코드 출력이 기대와 같음 |
| 3-③ 응시와 제출(기본 기능 ③) | 시작 시각 이후에 응A로 로그인 → 첫 화면 → `contest-link` → `start-attempt` 누름 | `attempt-question`이 승인 문항 수만큼 한 화면에, 각 요소 안에 `answer-choice` 4개, `submit-answers` 1개, `start-attempt` 없음 |
| | 새로 고침, 첫 화면으로 갔다가 `contest-link`로 재진입 | 같은 문항 순서, 고른 답이 남음, `start-attempt` 없음 |
| | 문항마다 `answer-choice` 하나를 고르고 `submit-answers`를 두 번 빠르게 누름 | `result`가 「제출」로 시작하고 두 번째 누름으로 「막힘」으로 덮이지 않음 |
| | 출A로 로그인해 같은 대회에서 응시 시도 | `start-attempt`가 없거나, 누르면 result 「막힘」 |
| 3-④ 내 답안과 점수(기본 기능 ④) | 응A의 같은 대회 화면 | `my-answers` 1개, 그 안에 `my-score`(숫자만), `my-answer-row`가 문항 수만큼, 행마다 `my-choice`, `correct-choice` 0개, 행 안에 「정답」, 「오답」, 「맞음」, 「틀림」, ✓ 없음(5장 글자 점검) |
| 3-⑤ 순위표(기본 기능 ⑤) | 같은 화면 | `leaderboard-row` 1개 이상, 행마다 `rank`, `name`, `score`, `elapsed`가 숫자만(`name`은 표시 이름) |
| 3-⑥ 외부인 순위표(기본 기능 ⑥) | `logout` 누름 → 첫 화면 → 목록의 `contest-link` → 대회 화면 | `leaderboard-row`가 보임, 화면 글자와 순위표 응답 원문에 `@` 없음 |
| 3-⑦ 깃허브 로그인(기본 기능 ⑦) | 외부인 첫 화면에서 `login-github` 누름 | 주소가 `github.com`으로 바뀜. 이 화면까지만 클로드가 확인하고 캡처함(로그인 전 화면만, 개인 정보가 보이지 않게). 인증 뒤 복귀와 로그인 상태는 사용자가 직접 하고 배포 주소로 돌아오는지 본다 |
| 3-⑧ AI 초안(기본 기능 ⑧) | 가. 출A로 시작 전 새 대회의 화면에서 `source-text`를 채우고 `ai-draft`를 1번만 누름(채점 프로그램도 1회) | 약 30초 안에 (1) 초안 카드 1~3개가 생기고 모두 `question-approve`가 있으며 출처가 빔, 또는 (2) result가 「실패」로 시작하고 손으로 넣는 칸을 안내하는 문장이 나오며 `question-body`로 포커스 이동. 둘 다 통과 |
| | 나. `source-text`를 비우고 `ai-draft` | result 「실패: 자료가 비어 있습니다.」로 시작, AI를 부르지 않음, 초안 수 변화 없음 |
| | 다. 가에서 생긴 AI 초안의 `question-approve`를 출처를 비운 채로 누름 → 출처를 채우고 다시 누름 | 앞은 result 「막힘」, 뒤는 승인 |
| | 라. `source-text`에 20,001자를 넣고 `ai-draft` | 거부(result 첫 낱말은 PRD가 정하지 않음), 초안이 생기지 않음 |
| | 마. 저장소: `git grep -n "openrouter.ai/api/v1/chat/completions" -- lib` | 1건 이상. 서버 환경 변수에서 키를 읽는 코드가 있음 |
| 3-⑨ 대회 50개 | admin으로 `[시험]` 대회 50개 이상을 시작 전, 진행 중, 끝난 상태가 섞이게 만든 뒤 외부인으로 첫 화면을 연다 | `contest-link` 개수가 DB의 대회 수와 같음, 「더 보기」 단추와 쪽 번호가 없음, 모든 항목이 DOM에 있음. 시험 뒤 admin으로 삭제(6장) |
| 3-⑩ 오류 화면 | `/contests/abc`, `/contests/00000000-0000-0000-0000-000000000000` 열기(외부인) | 한국어 안내(PRD F1-4), 첫 화면으로 가는 링크 |

`result` 첫 낱말은 공고 2.6.6항에 따라 제출 「제출」, 지각 「지각」, 막힘 「막힘」, AI 실패 「실패」다. 첫 낱말 뒤의 부호와 설명은 확인하지 않는다. 그 밖의 결과는 이 네 낱말로 시작하지 않아야 한다(PRD 7.3절 4번).

---

## 4. 시간 규칙 시험 절차

### 4.1 원칙

- 대기가 긴 시험이므로 3장과 H 시험을 나란히 하면서 이 장을 한 번 실행한다. 수정 뒤에 한 번 더 실행한다(12/12 밤, 12/13 오후).
- 실제 시계를 쓴다. `shiftContest`, `shiftAttempt`는 경계를 빨리 보려는 DB 시험에만 쓰고, 그 결과를 「시계를 앞당긴 시험」으로 표시한다. 4장의 결과는 「실제 시계」로 표시한다.
- 시각은 모두 DB 서버 시각 기준으로 적는다. 기록은 `qz_attempts`의 `started_at`, `submitted_at`을 admin으로 읽은 값과 화면 캡처의 시각을 함께 남긴다.
- 사용자마다 별도 context를 쓴다(3.1절). 같은 context에서 번갈아 로그인하면 응B의 제출 시각이 흔들리므로 지각 경계는 310~330초 안에서 제출한다.
- 대회 길이는 6분, 문항은 5개다. S는 시작 시각, E = S + 6분, 정답 공개 R = E + 5분 = S + 11분이다.

### 4.2 대기 시간을 줄이는 순서

1. 12/11 밤이나 12/12 오전에 F를 하나도 안 기다리는 시험(DB 시험, H 시험의 시각 무관 부분, 3장)을 먼저 끝낸다.
2. 4-T0에서 대회 두 개를 한꺼번에 준비한다. K1은 응시용, K2는 시작 전과 종료 뒤 응시 시도용이다. 같은 S와 E로 만든다.
3. S 전부터 R 뒤까지 약 15분은 한 번만 기다린다. 이 시간 동안 3장의 3-⑦~3-⑩, 5장의 화면 점검, H 시험 가운데 시각과 무관한 것을 실행한다.
4. 4-T5의 315초 대기(S + 0:20 ~ S + 5:35)와 4-T7의 정답 공개 대기(S + 6:30 ~ S + 11:00)는 각각 다른 시험으로 채운다.

### 4.3 타임라인

| 단계 | 시각 | 하는 일 | 기대 |
|---|---|---|---|
| 4-T0 | S − 6분 | 헬퍼 `makeContest`(`startsInMin` 5, `durationMin` 6)와 `addQuestions`(5개, 승인)로 K1, K2를 만든다. S와 대회 id를 기록한다. 응A, 응B, 응C의 context를 준비한다 | K1, K2의 승인 문항 5개 |
| 4-T1 | S − 3:00 | 응C가 K2 대회 화면에서 `start-attempt`(없으면 사유 글 확인) 또는 REST `rpc/qz_start_attempt`. 외부인과 응A가 `qz_questions`를 읽음 | 시작 전 응시는 막힘, 정답은 응답에 없음 |
| 4-T2 | S + 0:10 | 응A가 K1에서 `start-attempt`. 응A의 context에는 `Date`를 30분 앞으로 덮어쓴다(`context.addInitScript`, 로그인이 깨지면 5분으로 줄이고 그 사실을 적음). 남은 시간 표시와 DB 시각(`qz_attempt_questions`의 `db_now`, `deadline`)을 비교 | `started_at`이 서버 시각, 남은 시간이 서버 기준(브라우저 시계와 무관), `start-attempt`가 사라짐 |
| 4-T3 | S + 0:30 | (가) 화면 이탈: 응A 화면에서 `visibilitychange`(hidden)와 `blur`, `visible`과 `focus` 이벤트를 두 번 보냄(실제 탭 전환이 안 되면 이벤트 흉내. 사용자가 실제 탭 전환으로 한 번 보조 확인) → 안내 문구 「응시 화면을 2번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」, 출A의 응시 목록 `leave-count` 2. (나) 시작 뒤 수정 금지(화면): 출A의 K1 화면(5-S8)에 입력 칸과 단추가 없음. (다) 시작 뒤 수정 금지(REST): 출A 토큰으로 `rpc/qz_save_question`, `qz_save_source`, `qz_approve_question`, `qz_delete_question`, `qz_update_contest`(제목과 시각), `PATCH qz_questions` | 이탈이 점수에 영향 없음, (나)와 (다)는 모두 막힘, 문항과 자료 그대로 |
| 4-T4 | S + 0:50 | 응A가 모두 고르고 `submit-answers`(Date 덮어쓰기는 그대로) | result 「제출」, `my-score` 숫자, 클라이언트 시각이 달라도 지각 아님 |
| 4-T5 | S + 0:20에 시작한 응B | 응B가 K1에서 `start-attempt`(Date는 10분 뒤로 덮어쓰지 않고 10분 앞으로, 즉 시계가 느리게 가는 것처럼 덮어씀). 대기 후 started_at + 315초(허용 310~330초)에 첫 화면 → `contest-link`로 재진입. 문항과 선택지가 남는지 확인하고 답을 골라 `submit-answers` | 재진입 화면에 `attempt-question`, `answer-choice`가 있고 지각 안내가 보임, result 「지각」으로 시작, `my-score` 0, 순위표(외부인)에 응B 없음, 출A의 응시 목록에 응B의 지각 표시 |
| 4-T6 | S + 5:40 ~ S + 6:15 | 응C가 K1에서 `start-attempt`(E 전), E(S + 6:00)가 지난 뒤 `submit-answers`. 또 S + 6:05에 응C가 K2에서 `start-attempt`와 REST | 응C의 제출은 「제출」이고 순위표에 포함됨(종료 뒤 제한 시간 안). K2의 종료 뒤 응시는 막힘 |
| 4-T7 | S + 7:00과 S + 10:50(R 직전) | 응A, 응C의 `my-answer-row` 안에 정답 관련 글과 `correct-choice` 없음(5-S13). 외부인, 응A, 응C, 출B가 `qz_questions?select=correct_choice`와 `rpc/qz_attempt_questions`, `qz_my_result` 요청. 출A는 같은 요청으로 정답을 읽음 | 출A 말고는 정답 없음. 출A는 읽음 |
| 4-T8 | S + 11:10(R 직후) | 응A, 응B, 응C 화면 새로 고침 → `my-answer-row`마다 `correct-choice`와 `my-choice`가 선택지 글자. 응B가 응A의 응답을 읽는 요청(H4). 외부인과 응시하지 않은 사용자가 정답을 읽는 요청 | 자기 답안과 정답을 함께 봄, 남의 답안은 계속 막힘, 응시하지 않은 사람은 공개 뒤에도 정답을 못 봄(PRD D22) |

### 4.4 DB 쪽 보완(시계를 앞당긴 시험)

| 시험 | 방법 | 기대 |
|---|---|---|
| 지각 경계 | `extra E25`: `shiftAttempt`로 약 290초와 약 310초 | 290초는 「제출」, 310초는 지각 0점 |
| 정답 공개 경계 | `extra E29`: `shiftContest`로 종료 + 4분 50초, 종료 + 5분 10초 | 앞은 `correct_choice_text` 없음, 뒤는 있음 |
| 응시 경계 | `att`: `blocked before start and at/after end` | 시작 전, 종료 직후 거부 |
| 종료 뒤 제한 시간 안 | `sub`: `submit after contest end but within 5 minutes is on time` | 「제출」 |

---

## 5. 화면별 data-testid 점검 목록

### 5.1 점검 방법

모든 화면에서 공고 2.6.11항의 코드를 고치지 않고 실행해 ①, ② 줄을 남긴다(② 「없음」이 기대). 2.6.11항의 코드는 이름이 한 번이라도 있으면 통과시키므로, 아래 점검 코드를 `browser_evaluate`로 함께 실행한다. 쿠키와 저장소를 읽는 코드(`document.cookie`, `localStorage` 전체 출력)는 실행하지 않는다.

개수 점검(기대는 아래 표의 개수):

```js
(() => { const c = {}; document.querySelectorAll('[data-testid]').forEach(e => { const t = e.getAttribute('data-testid'); c[t] = (c[t] || 0) + 1; }); return c; })()
```

숫자만 점검(기대는 빈 배열):

```js
['rank','score','elapsed','leave-count','my-score'].flatMap(t => [...document.querySelectorAll('[data-testid="' + t + '"]')].map(e => [t, e.textContent.trim()])).filter(([, v]) => !/^\d+$/.test(v))
```

정답 관련 글 점검(공개 전 `my-answer-row` 안, 기대는 빈 배열):

```js
[...document.querySelectorAll('[data-testid="my-answer-row"]')].filter(r => /정답|오답|맞음|틀림|✓|✔/.test(r.textContent) || r.querySelector('[data-testid="correct-choice"]')).length
```

초안 카드 점검(초안 2개 이상일 때): 각 `question-approve`에서 위로 올라가며 `question-approve`가 정확히 1개인 가장 큰 조상 요소를 찾고, 그 요소의 글자에 그 초안의 본문이 있고 다른 초안의 본문이 없는지 본다.

```js
[...document.querySelectorAll('[data-testid="question-approve"]')].map(b => { let n = b; while (n.parentElement && n.parentElement.querySelectorAll('[data-testid="question-approve"]').length === 1) n = n.parentElement; return n.innerText.slice(0, 120); })
```

표지 점검 코드가 첫 화면에서만 도는 일이 없도록, 모든 점검은 화면 상태마다 따로 한다. 아래 개수에서 「n」은 그 화면에 해당 항목이 n개라는 뜻이다.

### 5.2 화면 상태별 목록

모든 화면의 공통: `build-sha` 1개(7자리 또는 로컬에서 `local`), `submitter` 1개(「1947 송민서」), `result`는 0개 또는 1개, ②줄 「없음」.

| 번호 | 화면 상태 | 있어야 함 | 없어야 함 |
|---|---|---|---|
| 5-S1 | `/` 외부인 | `login-email`, `login-password`(type password), `login-submit`, `login-github`, `contest-link`(대회 수만큼, 최신이 위) | `logout`, `contest-title`, `contest-starts`, `contest-ends`, `contest-save`, 문항과 응시 관련 표지 전부 |
| 5-S2 | `/` 출제자 | `logout`, `contest-title`, `contest-starts`(type datetime-local), `contest-ends`(type datetime-local), `contest-save`, `contest-link` | `login-email`, `login-password`, `login-submit`, `login-github`, `start-attempt`, `attempt-question` |
| 5-S3 | `/` 응시자 | `logout`, `contest-link` | `contest-save` 등 개최 칸, `login-*` 4개 |
| 5-S4 | `/login` | `login-email`, `login-password`, `login-submit`, `login-github`. 로그인 실패 뒤 `result` 「막힘」으로 시작 | `logout`, `contest-*` 입력 칸 |
| 5-S5 | `/onboarding`(역할없음) | `logout` | `login-*`, 개최 칸, `start-attempt` |
| 5-S6 | 대회 화면 외부인, 역할없음, 다른 출제자, 진행 중이나 끝난 대회 | `leaderboard-row`(제출자가 있으면, 행마다 `rank`, `name`, `score`, `elapsed` 각 1개) | `start-attempt`, `attempt-question`, `answer-choice`, `submit-answers`, `source-text`, `source-save`, `ai-draft`, `question-*`, `my-answers`, `leave-count`, `correct-choice` |
| 5-S7 | 대회 화면 출제자, 시작 전 | `source-text`, `source-save`, `ai-draft`, `question-body`, `question-choice-1`~`4`, `question-correct`(값 1~4 선택 상자), `question-criterion`, `question-evidence`, `question-evidence-source`, `question-save` 각 1개(양식 1개), `question-approve`는 초안 카드 수와 같음 | 승인한 문항 카드 안의 `question-approve`, `start-attempt`, `attempt-question`, `answer-choice`, `submit-answers`, `my-answers`, 승인 취소 단추의 표지 |
| 5-S8 | 대회 화면 출제자, 시작 뒤 | `leave-count`(응시마다 1개, 숫자만), 응시가 있으면 `leaderboard-row` | `question-save`, `question-body`, `source-text`, `source-save`, `ai-draft`, `question-approve` |
| 5-S9 | 응시자, 응시 가능, 응시한 적 없음 | `start-attempt` 1개 | `attempt-question`, `answer-choice`, `submit-answers`, `my-answers` |
| 5-S10 | 응시자, 응시 불가(시작 전, 종료 뒤, 승인 문항 4개 이하나 21개 이상) | 사유 글 | `attempt-question`. `start-attempt`는 없거나, 있으면 누르면 `result` 「막힘」 |
| 5-S11 | 응시자, 응시 중 | `attempt-question`이 승인 문항 수만큼, 각각의 안에 `answer-choice` 정확히 4개(선택지 글자만, 번호 앞붙임 없음), `submit-answers` 1개, 이탈 안내 글(표지 없음) | `start-attempt`(진행 중 응시에 없음), `my-answers`, `my-answer-row`, `correct-choice`, `leave-count`(응시자 화면에는 없음), 「다음」 단추(글자) |
| 5-S12 | 응시자, 제한 시간이 지난 뒤 재진입(제출 전) | 5-S11과 같음, 지각 안내 글 | `start-attempt` |
| 5-S13 | 응시자, 제출 뒤, 정답 공개 전 | `my-answers` 1개, `my-score` 1개(숫자만), `my-answer-row`와 `my-choice`가 문항 수만큼 | `correct-choice`, 행 안의 「정답」, 「오답」, 「맞음」, 「틀림」, ✓, `attempt-question`, `answer-choice`, `submit-answers`, `start-attempt` |
| 5-S14 | 응시자, 정답 공개 뒤 | 5-S13에 더해 `correct-choice`가 `my-answer-row`마다 1개(선택지 글자) | 위와 같음 |
| 5-S15 | 응시자, 지각 제출 직후 | `result` 「지각」으로 시작, `my-score` 0 | 순위표에 본인 행 없음 |
| 5-S16 | 순위표(모든 화면의 `leaderboard-row`) | `rank`, `score`, `elapsed`가 숫자만, 같은 점수와 같은 풀이 시간이면 같은 `rank`, 다음 순위는 건너뜀 | 이메일과 `@`, 「3점」, 「3/5」 |
| 5-S17 | `/` 대회 50개 이상 | `contest-link` 개수가 DB의 대회 수와 같음 | 「더 보기」 단추, 쪽 번호, 개수 제한 |

`contest-new`, `leaderboard-link`, `my-answers-link`는 개최 칸, 순위표, 내 답안이 대회 화면과 첫 화면에 이미 있으므로 두지 않는다(PRD D18). 없어도 통과다. 목록에 없는 이름이 보이면 ②줄이 잡아낸다.

---

## 6. 시험 데이터와 계정

### 6.1 시험 계정 6개

모두 이메일 도메인이 `@example.test`이고 표시 이름은 꾸민 이름이다. `tests/db/setup-test-users.mjs`가 만든다(이미 있으면 건너뜀). 비밀번호는 환경 변수 `TEST_USER_PASSWORD`로만 다루고, 이 문서와 증거에 쓰지 않는다.

| 도우미 키 | 이메일 | 표시 이름 | 역할 |
|---|---|---|---|
| `setterA` | `qz-test-setter-a@example.test` | 시험출제자A | setter |
| `setterB` | `qz-test-setter-b@example.test` | 시험출제자B | setter |
| `playerA` | `qz-test-player-a@example.test` | 시험응시자A | player |
| `playerB` | `qz-test-player-b@example.test` | 시험응시자B | player |
| `playerC` | `qz-test-player-c@example.test` | 시험응시자C | player |
| `norole` | `qz-test-norole@example.test` | (프로필 없음, 시험 중 「시험무역할」을 만들고 정리) | 없음 |

### 6.2 채점용 계정 5개

- 이메일과 표시 이름은 「공고 4.2절 1번 표」와 같고, 비밀번호는 e-class 쪽지의 값이다. 환경 변수 `GRADER_PW_*`로만 다룬다.
- 마지막 확인에만 쓴다: 마감 점검 M1(로그인과 역할 확인), 12/13 저녁 최종 리허설 1회(3장 전체를 채점용 출제자1, 응시자1~3으로 한 번 실행). 그 밖의 시험에는 쓰지 않는다.
- 채점용 계정으로 만든 대회와 응시는 남아 있어도 된다(공고 4.2절 1번). 비밀번호는 바꾸지 않는다(공고 3.2절 6번).

### 6.3 시험 데이터 규칙

- 대회 제목은 `[시험]`으로 시작한다. 자료와 문항은 지어낸 내용만 쓴다. 실제 사람의 이름, 학번, 이메일을 문항, 계정, 캡처, 증거에 쓰지 않는다(공고 3.2절 4번, 총점 -3).
- XSS 시험 문자열은 `window.__xss`를 켜는 해 없는 문자열만 쓴다.
- 깃허브 로그인 화면 캡처는 로그인 전 화면까지만 찍는다. 로그인 뒤 화면은 계정 정보와 이메일이 보이므로 필요하면 가려서 찍는다.

### 6.4 정리 방법

- 앱은 삭제 기능이 없고 DB도 삭제를 거부한다(PRD D20). 정리는 admin(secret 키, 로컬)으로만 한다.
- PLAN에 없음: `tests/db/cleanup.mjs`를 제안한다. 제목이 `[시험]`으로 시작하고 만든 사람이 시험 계정인 대회만 대상으로 하고, 삭제 전에 대상 목록을 출력해 눈으로 확인한 뒤 자식 행부터 지운다(`qz_responses`, `qz_attempt_items`, `qz_attempts`, `qz_questions`, `qz_sources`, `qz_contests`). `norole`의 프로필 행도 지운다.
- 정리하는 때: DB 시험이 끝난 뒤(`afterAll`), 3-⑨의 50개 시험 뒤, PLAN 작업 14의 2단계.
- 같은 Supabase 프로젝트를 장보기 앱과 함께 쓰므로 `qz_`가 아닌 테이블과 정책, Auth 설정은 건드리지 않는다(PRD D25, D28). 채점용 계정이 만든 데이터는 지우지 않는다.

---

## 7. 증거 규칙

PLAN의 절차 E(증거 남기기)와 절차 F(클로드의 결과가 실제와 다를 때)를 따른다. 저장소는 마감 뒤에 공개되므로 아래를 모두 지킨다.

1. **판을 먼저 적는다.** 시험 대상이 로컬이면 같은 터미널에서 `git log -1 --oneline`을 먼저 실행하고, 배포 앱이면 화면 아래 `build-sha`가 보이게 캡처한다. 고치기 전 상태의 증거가 된다(공고 3.3절 5번 나.).
2. **가리기 도구를 먼저 시험한다.** `npx vitest run tests/redact.test.ts`가 통과해야 증거를 저장한다.
3. **저장은 가리기 스크립트를 거친다.** 출력을 직접 붙여 넣지 않는다.

```bash
f="tests/evidence/<한국 시각 YYYYMMDD-HHMM>-<주제>.md"
{ echo '> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.'; echo '```'; git log -1 --oneline; echo '$ <시험 명령>'; <시험 명령> 2>&1; echo '```'; } | node tests/redact.mjs > "$f"
```

4. **가리는 것.** 로그인 토큰(`access_token`, `refresh_token`, `Authorization: Bearer` 값), 쿠키(`Cookie`, `Set-Cookie`, `sb-…-auth-token` 값), 비밀번호, OpenRouter 키(`sk-or-`), Supabase secret 키(`sb_secret_`), `eyJ`로 시작하고 점이 2개 있는 문자열. 값만 `[가림]`으로 바꾸고 이름, 명령, 상태 코드, 나머지 응답은 고치지 않는다. publishable 키와 프로젝트 주소는 제출물에 내는 공개 값이므로 가리지 않아도 된다.
5. **스크립트가 처음부터 출력하지 않게 쓴다.** `tests/attacks/lib.mjs`의 `signIn`은 토큰을 반환만 하고 출력하지 않는다. 요청 헤더 전체를 출력하지 않는다.
6. **Playwright MCP의 결과도 같은 규칙이다.** `browser_network_requests`나 `browser_network_request`의 출력에는 `Authorization`과 `Cookie`가 들어 있을 수 있다. 그대로 저장하지 않고 가리기 스크립트를 거치거나 필요한 줄(주소, 상태 코드, 응답 본문)만 옮긴다. `document.cookie`와 `localStorage`를 읽지 않는다.
7. **커밋하기 전 비밀 값 검색을 하고 출력이 없어야 한다.** 명령과 출력도 증거 파일에 덧붙인다.

```bash
git grep -nE 'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.|sk-or-v1-[0-9a-f]{16,}|sb_secret_[A-Za-z0-9_-]{16,}|(access|refresh)_token"\s*:\s*"[A-Za-z0-9._-]{8,}' -- tests docs
git grep -nE 'GRADER_PW_[A-Z0-9]+=|TEST_USER_PASSWORD=|Authorization: Bearer [A-Za-z0-9]' -- tests docs
```

8. **마감 전에는 기록 전체도 검색한다**(PLAN 작업 13의 3단계). `git rev-list --all`의 결과가 길어 명령줄 길이를 넘으면 `git log --all -p -S'sb_secret_'`처럼 나누어 검색하고 그 사실을 적는다.
9. **가린 파일에는 머리에 「비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.」을 적는다.** 가린 것은 증거를 고친 것이 아니다. 가린 것 말고 출력을 요약하거나 고치면 증거로 인정받지 못한다(공고 3.3절 5번 나.).
10. **시각은 한국 시각으로 확인해서 쓴다.** 증거 파일 이름과 `docs/EVIDENCE.md` 대장의 시각은 PowerShell `[System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'Korea Standard Time').ToString('yyyy-MM-dd HH:mm')`의 값을 쓴다(Git Bash의 `date`는 UTC로 나올 수 있음. 문서 사이의 어긋남 5번).
11. **캡처도 같은 규칙이다.** 화면에 토큰, 쿠키, 비밀번호 칸의 값, 개발자 도구에서 펼친 `Cookie`와 `Authorization` 헤더가 보이면 안 된다. 배포 앱 캡처에는 `build-sha`가 보여야 한다. 캡처 파일 위치는 `tests/evidence/captures/`를 제안한다(PLAN은 위치를 정하지 않음).
12. **대장.** `docs/EVIDENCE.md`에 한 줄을 더한다: 날짜와 시각, 커밋 앞 7자리, 세션 이름, 원문 파일 경로, 캡처 파일 이름, 무엇을 확인했는지. 실제로 일어난 일만 적는다(공고 3.2절 8번, 꾸민 사례마다 -10).
13. **실제와 다른 곳을 찾았을 때(절차 F).** 고치기 전 상태를 먼저 커밋 → 클로드의 잘못된 보고가 보이는 대화 화면을 캡처(세션 이름과 시각) → 고치기 전 상태에서 실패 출력을 남김 → 그 규칙을 클로드에게 알린 곳을 적음(예: 「커밋 `<7자리>`의 공고 2.2절 3번」) → 고친 뒤 같은 시험을 다시 실행해 남김 → 가, 나, 다를 채움. 리뷰어 에이전트나 스킬의 지적은 직접 실행한 출력을 함께 붙여야 증거가 된다.

---

## 8. 합격 기준과 보고 형식

### 8.1 게이트

PRD 15.2절의 G0~G3에 이 시험 계획의 통과 조건을 맞춘 것이다. 게이트 통과는 조건의 증거(요청과 응답 원문, 캡처, 출력)가 `tests/evidence/`에 있을 때만 선언한다.

| 게이트 | 때 | 통과 조건 |
|---|---|---|
| G0 | 12/11(금) 밤 | 단위 시험 `sha`, `redact` 통과. `rls` 전체 통과. Supabase MCP 조회에서 모든 `qz_` 테이블의 RLS 켜짐. 배포 앱에서 이메일 로그인이 되고(F2-1), 로그아웃 상태 첫 화면에 `build-sha`와 `submitter`가 보임(F1-2, 절차 3-0) |
| G1 | 12/12(토) 밤 | 절차 3-①~3-⑧ 8가지가 모두 통과, 절차 3-⑨와 3-⑩ 통과, 5-S1~S17 표지 점검 ②줄 「없음」과 개수 점검 통과, `npx vitest run tests/db` 전체 통과. 절차 4-T0~T8 한 번 실행하고 결과가 시각과 함께 남음(실패해도 결과와 원인은 남김) |
| G2 | 12/13(일) 오후 | R1~R23 모두 통과, H1~H25 모두 막힘(요청과 응답 원문 있음). 안 되는 것이 있으면 절차 F로 고치고 같은 시험을 다시 실행해 통과를 남기거나, 못 고친 원인을 기록. `/quiz-rule-check`에 「어김」 없음, 「확인하지 않음」은 실제로 다시 확인. code-reviewer 지적마다 재현 결과와 받아들였는지 근거. 비밀 값 검색 0건(저장소, 기록, 배포 번들). `npx vitest run` 전체 통과. 4장을 수정한 판에서 한 번 더 실행 |
| G3 | 12/13(일) 22:00 | 코드 동결. 채점용 계정 5개 로그인과 역할 확인(M1), 최종 리허설 1회 통과, `db/schema.sql`이 DB와 같음(M3), 시험 데이터 정리. 이후는 `*.md`, `docs/`, `report/`, `.claude/`, `tests/`만 고침 |

### 8.2 마감 점검 (12/14, PRD 15.3절)

| 번호 | 완료 기준 | 하는 일 | 기대 |
|---|---|---|---|
| M1 | F13-1 | 채점용 5개로 배포 앱에 로그인하고 역할만 확인(비밀번호는 출력하지 않음), Supabase MCP로 `qz_profiles` 조회 | setter 2, player 3, 표시 이름 일치 |
| M2 | F13-2 | `README.md`를 읽고 앱 주소, 역할마다 3줄 안팎의 쓰는 법, 「2가지 방식을 함께 씀」, 더한 테이블과 열(PLAN 작업 15의 2단계 목록)을 확인 | 모두 있음 |
| M3 | F13-3 | Supabase MCP로 현재 `qz_` 테이블, 정책, 함수를 조회하고 `db/schema.sql`과 비교 | 같음 |
| M4 | F13-4 | `git ls-files docs/PRD.md docs/DESIGN.md docs/PLAN.md docs/TEST-PLAN.md CLAUDE.md README.md`, `.claude/agents/`, `.claude/skills/`, `report/` | 모두 있음 |
| M5 | F13-5 | `git rev-parse --short=7 final`, `git ls-remote --tags origin final`, 배포 앱 `build-sha` | 같음, 태그가 깃허브에 있음 |
| M6 | F13-6 | `tar -tf ..\학번_저장소.zip | Select-String '.git/HEAD'`, `tar -tf ..\학번_저장소.zip | Select-String 'node_modules/|\.next/'` | 앞은 1줄, 뒤는 0줄 |
| M7 | F13-7 | Supabase MCP로 프로젝트 상태 조회, 앱을 한 번 사용 | 활성 |
| M8 | F13-8 | `git ls-files | Select-String 'session-export'` | 0줄. 대화 기록 zip 묶기는 사용자가 직접 |

### 8.3 보고 형식

「통과」, 「막힘」, 「어김」은 아래 형식으로 요청 원문과 응답 원문을 함께 붙일 때만 쓴다. 실행하지 않은 시험은 「확인하지 않음」과 이유를 적는다.

- 「통과」: 기능이 기대대로 됨(3장, 4장의 「된다」 쪽, DB 시험의 허용 시험).
- 「막힘」: 규칙을 어기는 요청이 서버나 DB에서 거부됨(H 시험, 「막힌다」 쪽).
- 「어김」: 기대와 다름(뚫림, 기능 안 됨).
- 「확인하지 않음」: 실행하지 않음.

항목 하나의 형식:

```
### [H07] 막힘
- 판: 배포 앱, build-sha `<7자리>`(캡처 `<파일 이름>`). 로컬이면 같은 터미널의 `git log -1 --oneline` 출력 `<붙임>`
- 보낸 사람: 응시자A(로그인, 토큰은 [가림])
- 요청 원문: `POST <Supabase 주소>/rest/v1/rpc/qz_start_attempt` + 본문 `<붙임>`
- 응답 원문: `HTTP <상태 코드> <본문 원문>`
- 기대: 거부. 실제: 거부. 확인: 요청 뒤 admin으로 응시 행 수를 다시 읽음 `<붙임>`
- 관련 기본 기능: 절차 3-③ 통과(증거 파일 `<경로>`)
- 구분: 직접 확인
- 증거 파일: `tests/evidence/<파일 이름>.md`
```

어김(버그) 보고의 형식:

```
### [버그] <한 줄 제목> (심각도: 상, 중, 하)
- 재현 방법: <보낸 사람, 요청 또는 단계 번호, 순서>
- 기대한 결과: <공고나 PRD 번호와 함께>
- 실제 결과: <응답 원문 또는 화면 캡처>
- 판: <build-sha 또는 git log -1 --oneline>
- 구분: 직접 확인 또는 추측(추측이면 근거를 적고 확인 방법을 제안)
```

고칠 점은 심각한 것부터 쓴다. 심각도 순서는 (1) 정답이나 남의 답안이 새는 것, 역할과 점수를 바꿀 수 있는 것, 두 번 응시, (2) 시작 뒤 수정이 되는 것, 승인 규칙이 뚫린 것, 지각이 순위표에 들어가는 것, (3) 표지 오류로 채점 프로그램이 멈출 것, (4) 안내 문구와 표시 문제 순이다. 직접 확인한 것과 추측한 것은 섞어 쓰지 않는다. 에이전트나 스킬이 「막았다」고 보고한 것은 메인 세션이 같은 요청을 다시 보내 원문으로 확인한 뒤에만 「막힘」으로 적는다.

---

## 9. 위험과 시험의 한계

| 위험과 한계 | 영향 | 대응 |
|---|---|---|
| 채점 프로그램의 규칙 20건 목록은 비공개다 | 우리 R1~R23 후보가 20건과 다를 수 있음 | 23개를 모두 통과시키는 것을 목표로 함(PRD 14절 5번). 통과 여부가 채점과 같음을 증명하지 못함 |
| 채점 프로그램이 시작 시각을 지금 이 분으로 넣고 문항을 넣으면, 개최는 되지만 문항 등록이 규칙(공고 2.2절 3번)으로 막힘 | 그 시나리오라면 이후 항목이 실패할 수 있음. 공고의 규칙과 D1을 함께 지키면 피할 수 없음 | 절차 3-①의 c로 동작만 확인하고 결과를 보고함. 설계 결정은 사용자에게 맡김(문서 사이의 어긋남 2번) |
| 실제 시계를 기다려야 하는 시험이 길다(약 15분) | 일정 지연 | 4.2절의 순서로 다른 시험과 나란히 함. 수정 뒤에는 DB 보완 시험(4.4절)으로 경계를 먼저 보고 4장 전체는 한 번 더 |
| 시각 앞당기기는 admin이 시각 열을 직접 바꾼 것이다 | 실제 지연과 서버, 클라이언트 시각 차이를 증명하지 못함 | 결과에 「시계를 앞당긴 시험」으로 표시하고 4장의 실제 시계 결과를 따로 둠 |
| Supabase 프로젝트를 배포 앱, DB 시험, 장보기 앱이 함께 쓴다 | 시험 데이터가 첫 화면 목록에 섞임. 시험 중 장보기 앱의 데이터를 건드릴 위험 | `[시험]` 접두사와 정리 스크립트, `qz_` 밖은 건드리지 않음. 채점 전에 정리 |
| `shiftContest`와 `attacks`의 admin은 secret 키가 필요하다 | 키가 출력과 저장소에 남을 위험 | 로컬 `.env.local`에만 두고, 출력하지 않으며, 증거는 가리기 스크립트와 검색을 거침 |
| Playwright MCP는 실제 탭 전환, 두 번째 기기, 깃허브 비밀번호 입력을 못 한다 | 화면 이탈과 깃허브 로그인 복귀를 완전히 증명 못 함 | 이벤트 흉내와 사용자 직접 확인으로 나누고, 어느 쪽을 했는지 보고에 적음 |
| `h19`의 「OpenRouter 호출이 일어나지 않음」은 밖에서 볼 수 없다 | 응답만 보고 호출 여부를 알 수 없음 | 단위 시험 U01(`fetch` 호출 0회)과 응답 시간이 짧은지로 추정하고, 추측임을 표시 |
| 배포 앱에서 AI 호출 실패(키 오류)를 만들려면 Vercel 환경 변수를 바꿔야 한다 | 마감 전에는 가능하나 설정을 건드릴 위험, 마감 뒤에는 금지 | 키 오류는 로컬에서만 확인. 배포에서는 자료 비움과 길이 상한으로 실패 경로를 확인(절차 3-⑧). 마감 뒤에는 Vercel 환경 변수를 바꾸지 않음(공고 3.2절 1번) |
| OpenRouter 무료 모델의 지연과 실패 | 절차 3-⑧이 흔들림 | 초안 생성과 「실패」 둘 다 통과로 봄 |
| 표지 점검 코드는 철자와 존재만 확인한다 | 개수, 위치, 숫자만 규칙을 놓침 | 5장의 개수, 숫자, 카드 점검 코드를 함께 씀 |
| quiz-rule-check와 code-reviewer는 읽기만 한다 | 「지킴」과 「지적 없음」이 증거가 아님 | 실제 요청, 화면으로 다시 확인한 것만 증거로 인정 |
| Vercel 서버 시간대가 UTC | 한국 시각 해석이 어긋날 수 있음 | 절차 3-①의 e(고정 날짜), `kst` 시험을 `TZ=UTC`로도 실행 |
| Playwright에서 `datetime-local`에 값을 넣는 방식이 채점 프로그램과 다를 수 있다 | 채점 프로그램은 `2026-12-15T09:00`과 `+09:00` 붙은 글을 쓸 수 있음 | 화면에서는 `YYYY-MM-DDTHH:mm`만 시험하고, `+09:00` 형식은 `kst` 단위 시험 `keeps explicit offset`으로 확인. 화면에서 못 한 것은 「확인하지 않음」으로 적음 |
| `git rev-list --all`의 결과가 길어 검색 명령이 실패할 수 있음 | 기록 검색이 빠짐 | 7장 8번의 대체 명령 |
| 마감 뒤에는 앱 코드를 못 고친다 | 시험에서 늦게 나온 결함은 못 고침 | 12/13 22:00 코드 동결, 12/14 오전까지 큰 결함만 한정해 수정(PRD 14절 6번) |
| 이 시험으로 허점이 없다는 것을 증명하지 못한다 | 비공개 허점 점검에 새 변형이 있을 수 있음 | 시나리오를 더 생각해 H 목록에 더하고, 더한 시나리오도 같은 형식으로 보고 |

---

## 10. 시험 결과 (2026-12-13 실행분)

위 머리말(8줄)은 실행 결과를 이 문서에 쓰지 않는다고 했으나, 사용자가 2026-12-13 15:03에 작업 10과 11의 남은 시험 결과를 이 문서에도 넣으라고 해서 요약만 둔다. 원문과 캡처는 `tests/evidence/`에 있고, 대장은 `docs/EVIDENCE.md`이다. 모두 배포 앱 build-sha `798ad8f`에서 했다. 판정 낱말은 8.3절을 따른다.

| 시험 | 대응하는 곳 | 판정 | 결과 요약 | 증거 원문(캡처) |
|---|---|---|---|---|
| 대회 50개 이상 한 화면 | 절차 3-⑨, 5-S17, 공고 12/4 보완 2번 | 통과 | 시험 대회 50개(시작 전 17, 진행 중 17, 끝남 16)를 SQL로 넣어 DB 52개. 로그아웃 첫 화면 `contest-link` 52개, 서로 다른 주소 52개, 「더 보기」, 다음 글, 쪽 번호, `nav` 없음. 시험 계정 조건으로 50개 삭제, 2개 남음. 절차는 admin 스크립트가 아니라 Supabase MCP의 SQL로 넣고 지움 | `tests/evidence/20261213-1503-list50-deploy.md`(`20261213-1445-대회50개-로그아웃-첫화면-52개.png`) |
| 시작 뒤 출제자 화면, 화면 쪽 | 4-T3의 (나), R10, F4-6 | 통과 | 시작 뒤 화면에 입력 칸과 단추가 0개(숨김 방식), 문항 읽기 전용 5개와 응시 목록 | `tests/evidence/20261213-1503-after-start-setter.md`의 1번 |
| 시작 뒤 출제자 요청, REST 쪽 | 4-T3의 (다), R10, F3-8, F4-6, F5-8 | 막힘 | 함수 7개(자료 저장, 새 문항, 승인된 문항 수정, 삭제, 승인, 시작 시각, 종료 시각)는 400 `QZ_BLOCKED`, 표 직접 쓰기 5개는 403 `42501` | 같은 파일 3번 |
| 시작 뒤 서버 동작 4개 | 4-T3의 (다), R10 | 막힘 | 대회 고치기, 문항 저장, 승인, 지우기가 모두 `result` 「막힘: 시작한 대회는 …」, `ok` false(상태는 200) | 같은 파일 4번 |
| 시작 뒤 DB 전후 비교 | R10 | 통과 | 문항 5개, 승인 5개, 문항 해시, 자료 해시, 대회 시각이 시험 전, 후 모두 같음 | 같은 파일 2번, 5번 |
| 종료 직전 응시 | 공고 2.2절 5번, 4장 시간 규칙 | 통과 | 종료 15:00:00 대회에 14:59:02 응시 시작, 15:00:06 제출. DB `started_at` 05:59:03.08, `submitted_at` 06:00:06.75, `is_late` false, `score` 4(정답 4, 오답 1), 순위표 1행 63초 | `tests/evidence/20261213-1503-end-near-attempt.md`(`20261213-1500-종료직전응시-응시자-제출뒤-4점.png`) |
| 화면별 표지 점검 | 5장, 공고 2.6.11항 | 통과(철자와 존재만) | 출제자 4개 화면(첫 화면, 시작 전 승인만, 시작 전 초안 있음, 시작 뒤)과 응시자 2개 화면(응시 중, 제출 뒤) 모두 ②줄 「없음」. 출제자 시작 뒤 화면의 `leave-count` 값 「0」 | `tests/evidence/20261213-1503-testid-screens.md` |

아직 하지 않은 것(위 시험에서 빠진 것):

- 응시 시작 전 응시자 화면, 로그아웃 첫 화면, 정답 공개 뒤 화면의 표지 점검 ①②줄을 이번 묶음에서는 돌리지 않았다.
- 시작 뒤 출제자 화면의 `leave-count`가 이탈 횟수를 올바로 세는지(0이 아닌 값)는 이번에 보지 않았다.
- 지각 응시와 제때 응시가 섞인 순위표, 종료 1초 전 같은 경계 응시, 공개 시각 경계의 정답 공개는 하지 않았다.
- 4-T0~T8 전체, H1~H25 전체, R1~R23 전체는 이 표의 범위 밖이다.

이 장은 2026-12-13 15:03 시점의 요약이다. 이후 허점 시험(단계 0~6)과 배포 화면 점검의 원문은 tests/evidence/에, 요약은 docs/EVIDENCE.md에 있다.
