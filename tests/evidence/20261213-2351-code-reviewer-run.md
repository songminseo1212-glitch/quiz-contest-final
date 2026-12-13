<!-- 2026-12-13 23:51 KST, 옮겨 씀: 1장은 서브에이전트가 돌려준 보고를 그대로 옮겼고(하니스가 붙인 줄 앞 공백 2칸만 뺐다), 2장은 클로드가 돌린 명령과 출력을 옮겼다. -->
19bac04 docs: TEST-PLAN 1장과 10장의 어긋남과 실제 파일 이름 정정

# code-reviewer 서브에이전트 첫 실행과 지적 검증

- 실행: 메인 세션 「작업 13 최종 점검 계속」이 Agent 도구로 `code-reviewer`(`.claude/agents/code-reviewer.md`, 도구는 Read, Grep, Glob만)를 한 번 불렀다. 호출 시각은 2026-12-13 23:44 무렵(KST), 에이전트 작업 시간은 약 4분이다.
- 맡긴 범위: 승인 규칙 함수(007 마이그레이션과 그 앞 마이그레이션), 제출, 지각, 점수 계산, 접근 제한(RLS 정책과 서버 코드). 공고는 `docs/기말 과제 공고 261204.md`만 읽게 했다.
- 에이전트에게 준 지시문(요지): 파일을 고치지 말 것, `.env`를 열지 말 것, 비밀 값이 보여도 적지 말 것, 지적마다 번호, 심각도, 파일과 줄, 문제, 근거 코드 한 줄을 적을 것, 못 읽은 것은 「확인하지 않음」으로 적고 추측하지 말 것.
- 사용자가 에이전트에게 특정 결과를 시키지 않았고, 클로드도 결과를 유도하지 않았다. 아래 1장은 에이전트의 출력 원문이다.

## 1. 에이전트 출력 원문

## 검토 요약
- 읽기만 했고 파일은 고치지 않았다. `.env`는 열지 않았다. 비밀 값은 코드에서 보이지 않았다. `process.env` 사용처를 Grep으로 확인했고, 서버 코드는 publishable 키와 `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`만 쓴다(`lib/supabase/server.ts:9-10`, `app/actions/questions.ts:112-113`).
- 공고는 `docs/기말 과제 공고 261204.md`만 읽었다.
- 읽은 파일: `db/migrations/001~007`, `db/schema.sql`(일부), `lib/answers.ts`, `lib/kst.ts`, `lib/leave.ts`, `lib/result.ts`, `lib/types.ts`, `lib/fetch-all.ts`, `lib/redirect.ts`, `lib/supabase/server.ts`, `proxy.ts`, `app/actions/{attempts,questions,contests,auth}.ts`, `app/contests/[id]/page.tsx`와 `_components`(AttemptPanel, PlayerArea, StartAttempt, MyAnswers, Leaderboard, AttemptList, SetterPanel), `app/page.tsx`, `app/onboarding/page.tsx`, `app/auth/callback/route.ts`.
- 결과: 높음 0건, 중간 2건, 낮음 6건. 서버나 DB가 막아야 할 규칙을 화면에서만 막은 곳, 정답이 새는 길, 시작 뒤에 문항을 바꿀 수 있는 길, 남의 답안이나 순위가 보이는 길은 코드를 읽어서는 찾지 못했다. 다만 이 결과는 읽기만 한 것이다. 실제 요청으로 막혔는지는 확인하지 않았다.

## 지적

### 1. [중간] 승인 규칙의 「빈 칸」 판정이 일부 공백 글자를 놓친다
- 파일: `db/migrations/007_approval_invisible_chars.sql:13-19`(norm_ws), `:37-39`(판단 기준), `:54`(출처), `:57`(선택지). `db/schema.sql:773`, `:776`도 같다.
- 문제: `norm_ws`는 `\s+`를 공백으로 바꾼 뒤 `btrim`한다. 지우는 글자 목록(`:16`)에 줄바꿈 없는 공백(U+00A0, U+2007, U+202F), 점자 빈칸(U+2800), 변이 선택자 보충(U+E0100 이후)이 없다. 이 글자만으로 채운 판단 기준이나 근거의 출처는 `= ''` 검사를 통과할 수 있다. 근거 문장에는 `[[:alnum:]]` 검사(`:45`)를 따로 두었지만 판단 기준과 출처에는 없다.
- 영향: 최상급 표현이 든 문항을 판단 기준이 사실상 비어 있는 채로 승인할 수 있다(공고 2.5절 3번).
- 확인 필요: `\s`가 이 글자들을 공백으로 보는지는 DB의 로캘에 달려 있다. 실제 DB에 요청을 보내 확인하지 않았다.
- 근거 코드: `and qz_private.norm_ws(q.criterion) = '' then`
- 수정 방향: 판단 기준과 출처에도 글자나 숫자가 하나 이상 있어야 한다는 검사를 더한다.

### 2. [중간] 문항 읽기가 실패하면 빈 응시 화면에서 빈 답안이 제출된다
- 파일: `app/contests/[id]/page.tsx:46-47`, `:49-50`, `:43-44`, `:25`, `:63-66`. `app/contests/[id]/_components/AttemptPanel.tsx:76-77`.
- 문제: `rpc` 결과의 `error`를 확인하지 않고 `q.data ?? []`로 쓴다. `qz_attempt_questions`가 일시적으로 실패하면 `my_state`는 `in_progress`인데 문항이 0개인 응시 화면이 나온다. 이때 「답안 내기」를 누르면 빈 배열이 제출된다. `qz_submit`은 빈 배열을 받아 주므로 제한 시간 안이면 0점으로 확정되고, 이어서 풀 수 없다. 순위표 읽기 실패도 「아직 순위가 없습니다」로 보인다(`Leaderboard.tsx:11`).
- 근거 코드: `attemptQuestions = (q.data ?? []) as AttemptQuestion[];`
- 수정 방향: 읽기 오류가 있으면 안내 문구를 보이고 제출 단추는 두지 않는다. 서버 쪽 대안으로, 문항이 없는 응시 제출은 `qz_submit`이 막는 방법도 있다. 이건 공고에 없는 정책이므로 보고가 필요하다.

### 3. [낮음] 근거 문장 최소 길이 검사와 판단 기준의 내용 검사가 없다
- 파일: `db/migrations/007_approval_invisible_chars.sql:42-47`, `:38-39`.
- 문제: 근거 문장은 글자나 숫자가 하나라도 있고 자료의 부분 문자열이면 통과한다. 한 글자(예: 「는」)도 대부분의 자료에 들어 있어 통과한다. 판단 기준은 비어 있지만 않으면 된다. 서버가 내용을 판단하기는 어려우므로 한계로 보고 드린다.
- 근거 코드: `if strpos(v_src, v_ev) = 0 then`
- 수정 방향: 근거 문장 최소 길이를 두는 것을 검토한다. 이건 공고에 없는 기준이므로 정하면 보고가 필요하다.

### 4. [낮음] 승인 문항을 21개 이상 승인할 수 있고, 그러면 대회를 시작할 수 없게 될 수 있다
- 파일: `db/migrations/004_questions.sql:200-228`, `db/migrations/005_attempts.sql:37-40`.
- 문제: 승인 단계에는 개수 상한이 없고 응시 시작 단계에서만 5~20개를 검사한다. 출제자가 시작 전에 지우면 고칠 수 있지만, 시작 시각 뒤에는 고칠 수 없다. 공고 위반은 아니다. 응시 시작 쪽 검사는 공고대로 되어 있다.
- 근거 코드: `if v_count < 5 or v_count > 20 then`

### 5. [낮음] 응시 시작이 대회 행을 잠그지 않는다
- 파일: `db/migrations/005_attempts.sql:26`, `:37`.
- 문제: `qz_start_attempt`는 대회 행을 `for update` 없이 읽는다. 승인 쪽은 `lock_own_contest`가 잠그고 `now() >= starts_at`을 본다. 시작 시각 경계의 같은 순간에 승인 요청과 응시 시작이 겹치면 개수 검사와 승인이 어긋날 수 있다. 이론상의 문제이고 재현하지 않았다.
- 근거 코드: `select * into v_contest from public.qz_contests where id = p_contest_id;`

### 6. [낮음] 화면 이탈 횟수가 새로 고침에서도 오를 수 있다
- 파일: `lib/leave.ts:32`, `app/contests/[id]/_components/AttemptPanel.tsx:52-62`.
- 문제: 새로 고침이나 페이지 이동 때도 `visibilitychange`가 `hidden`이 되면 `left()`가 호출되어 `recordLeave` 요청이 갈 수 있다. 공고 2.2절 8번은 「다른 탭이나 창으로 옮겨 감」만 센다. 브라우저에서 실제로 세는지는 확인하지 않았다.
- 서버 쪽은 `qz_record_leave`가 제출 전의 본인 응시만 한 문장으로 올려서 경쟁 상태가 없다(`db/migrations/005_attempts.sql:102-105`).
- 근거 코드: `const onVisibility: Listener = () => (doc.visibilityState === 'hidden' ? left() : back());`

### 7. [낮음] 순위표 행의 React 키가 겹칠 수 있다
- 파일: `app/contests/[id]/_components/Leaderboard.tsx:24`.
- 문제: 키가 순위와 이름이다. `display_name`은 유일하지 않으므로 이름이 같고 순위도 같은 두 행이면 키가 겹친다. 행이 중복되거나 빠져 보일 수 있다.
- 근거 코드: `<tr key={`${r.rank}-${r.display_name}`} data-testid="leaderboard-row"`

### 8. [낮음] 문항 저장이 한 번에 처리되지 않는다
- 파일: `app/actions/questions.ts:56-75`.
- 문제: 자료를 먼저 저장하고(근거가 없어진 승인 문항은 이때 초안으로 돌아간다) 그다음 문항을 저장한다. 문항 저장이 실패해도 자료 저장과 승인 취소는 남는다. 응답은 「막힘」만 보여서 초안으로 돌아간 문항 수를 알려 주지 않는다.
- 근거 코드: `if (error) return blocked(error);`

### 9. [낮음, 보고 필요] 출제자는 다른 출제자의 대회에도 응시할 수 없다
- 파일: `db/migrations/005_attempts.sql:22-25`.
- 문제: 공고 2.1절 3번은 「자기가 만든 대회」만 막는다. 구현은 역할이 `player`가 아니면 모두 막는다. 공고와 다르게 정한 것이므로 따로 보고해야 한다. 채점이 출제자 2번 계정으로 출제자 1번의 대회에 응시를 시험한다면 걸릴 수 있다. 공고만으로는 알 수 없다.
- 근거 코드: `if v_role is distinct from 'player' then`

## 영역별 판단

### 영역 1. 승인 규칙 함수
조건별 확인 결과다.

| 공고 2.5절 3번 조건 | 확인 위치 | 결과 |
|---|---|---|
| 최상급 표현이면 판단 기준 필요 | `007:37-41` | 본문과 선택지를 `norm_ws`로 다듬어 검사한다. 지적 1은 예외 |
| 근거 문장이 자료에 있어야 함 | `007:42-53` | 비어 있음, 글자 없음, 자료 비어 있음, 자료에 없음을 모두 막는다. 양쪽에 같은 `norm_ws`를 적용한다 |
| 근거의 출처 | `007:54-56` | 비어 있으면 막는다. 지적 1은 예외 |
| 선택지 4개 서로 다름 | `007:57-60` | 비어 있음과 중복을 막는다(NFKC에 소문자 비교, 서로 다른 선택지 4개 미만) |

그 밖에 확인한 내용이다.
- 쓰기 경로: `001_tables.sql:143-146`이 `anon`과 `authenticated`의 테이블 쓰기 권한을 모두 회수한다. 쓰기 정책도 없다. 문항, 자료, 승인은 SECURITY DEFINER 함수로만 바뀐다.
- 우회 시도 1(문항을 고쳐 승인 상태를 유지): `qz_save_question`이 수정할 때 `approved = false`로 돌린다(`004:166`).
- 우회 시도 2(승인 뒤 자료를 바꿈): `qz_save_source`가 근거가 없어진 승인 문항을 초안으로 돌린다(`004:104-108`).
- 승인과 저장의 경쟁: 승인은 대회 행 잠금 뒤 문항을 다시 읽어 검사한다(`004:215-222`).
- 시작 뒤 변경 금지: `lock_own_contest`가 출제자 확인 뒤 `now() >= starts_at`이면 막는다(`004:73-78`). 이 함수를 쓰는 `qz_save_source`, `qz_save_question`, `qz_delete_question`, `qz_approve_question`, 그리고 같은 판정을 가진 `qz_update_contest`(`003:81-86`)가 모두 같은 규칙을 적용한다.
- 승인 취소 함수는 두지 않았다(`004:199`). 공고에 취소 기능은 요구되지 않는다.
- 승인 문항 수 5~20개: 응시 시작에서만 검사한다(지적 4).
- `db/schema.sql`과 마이그레이션 비교: `approval_problem`, `norm_ws`, `lock_own_contest`, `qz_approve_question`은 맞는다. `qz_save_question`, `qz_save_source`, `qz_delete_question`, `qz_update_contest`, `qz_create_contest`, `qz_choose_role`, `qz_contest_summary`는 schema.sql과 마이그레이션을 대조하지 않았다(확인하지 않음).

### 영역 2. 제출, 지각, 점수
지적 2와 6 외에는 코드 읽기에서 문제를 찾지 못했다.
- 시간 판정: 모두 DB의 `now()`다. 지각은 `now() > started_at + interval '5 minutes'`이고 300초 이내는 지각이 아니다(`005_attempts.sql:68`). 지각이면 `score = 0`으로 저장한다(`:70`). `ends_at`을 넘어도 제한 시간 안이면 제출된다(`qz_submit`에 `ends_at` 검사가 없다).
- 순위표: `a.is_late = false`와 `submitted_at is not null`만 넣는다(`006:173-174`). 순위는 `rank()`라서 1, 1, 3으로 나온다. `elapsed`는 `floor(extract(epoch ...))`로 초 단위 버림이다(`006:169`).
- 중복 제출: `for update` 잠금 뒤 `submitted_at is not null`이면 막는다(`:26-32`). 점수와 `is_late`는 CHECK 제약으로 `submitted_at`과 함께 NULL이거나 값이 있다(`001:72-73`).
- 응시 시작 중복: `UNIQUE(contest_id, player_id)`와 `on conflict do nothing`으로 동시 요청도 한 번만 들어간다(`005:43-49`). 같은 문항 중복과 다른 응시의 문항을 보내는 경우도 막는다(`qz_submit:49-62`). 입력 형식 검사도 있다.
- 점수는 DB가 정한다. 클라이언트의 `score`를 받는 곳은 없다.
- 늦게 다시 들어온 응시자: `qz_attempt_questions`가 시각을 보지 않아 문항이 남는다(`005:88-103`). 12/04 보완 1번대로다.
- `lib/kst.ts`: 오프셋 없는 `datetime-local`은 `+09:00`으로 해석한다(`:10`). 존재하지 않는 날짜(2026-02-31)와 `Invalid Date`를 막는다. 판정은 DB가 한다.
- `lib/result.ts`: `QZ_BLOCKED:`를 「막힘: …」으로 바꾼다(`:12`). `lib/answers.ts`: localStorage는 새로 고침 뒤 고른 답을 되살리는 용도이고 점수에 쓰이지 않는다.
- 제출 결과: 지각은 「지각: …」, 제출은 「제출: N점」으로 시작한다(`attempts.ts:37`).

### 영역 3. 접근 제한
지적 9 외에는 코드 읽기에서 문제를 찾지 못했다.
- RLS: 7개 테이블이 모두 켜져 있다(`001:135-141`). 정책은 SELECT 7개뿐이다(`001:162-182`, schema.sql `918-937`에 같은 정의가 있음). 쓰기 정책은 없고 `using (true)`는 `qz_contests`의 SELECT 1개뿐이다(대회 목록은 외부인에게도 공개해야 하므로 맞다).
- 테이블 권한: `anon`은 `qz_contests` SELECT뿐이다(`001:154`).
- 정답: `qz_questions`와 `qz_sources`는 그 대회의 출제자만 읽는다. 응시자용 읽기 함수는 정답을 돌려주지 않는다. `qz_my_result`는 `now() >= ends_at + 5분` 전에는 `correct_choice_text`가 NULL이다(`006:139`). `MyAnswers.tsx:22`도 `revealed`일 때만 `correct-choice`를 그린다. 제한 시간 5분이 정답 공개 시각보다 먼저 끝나므로 응시 중에는 공개 시각이 오지 않는다.
- 다른 사람의 데이터: `qz_attempts`는 본인 또는 그 대회의 출제자만 읽는다. `qz_responses`와 `qz_attempt_items`는 본인 응시만 읽는다. `qz_profiles`는 본인 행만 읽는다. 이메일은 어떤 읽기 함수에도 없다(`qz_leaderboard`, `qz_attempt_list`).
- 역할, 점수: `qz_profiles`와 `qz_attempts`에 UPDATE 권한과 정책이 없다. 역할은 `qz_choose_role`이 처음 한 번만 넣는다(`002:17-19`, `:31-36`).
- 함수 권한: 모든 `qz_` 함수가 `revoke ... from public, anon`을 한다. 로그인이 필요한 함수는 `authenticated`에만 실행을 준다. 순위표와 대회 요약만 `anon`에도 준다(`006:178-179`, `005:139-140`). `search_path = ''`가 지정되어 있다.
- 서버 코드: secret 키를 쓰는 클라이언트가 없다(Grep으로 확인). `getClaims()`로 로그인 사용자를 판단하고 클라이언트가 보낸 `user_id`는 쓰지 않는다. 쓰기 Server Action은 모두 DB 함수를 호출하고, 사용자 권한 검사는 DB에서 한다.
- 로그인 복귀: `safeNext`가 `/`로 시작하는 상대 경로만 받는다(`redirect.ts:4`). `auth/callback`은 `origin`에 붙여 이동한다.
- 낮은 위험: `loginWithGithub`가 `redirectTo`를 요청 헤더에서 만든다(`auth.ts:24`). Supabase의 허용 주소 목록이 막아 줄 것으로 보이나 그 설정은 확인하지 않았다(확인하지 않음).

## 확인하지 않음
- 실제 배포 DB의 정책과 권한 상태는 조회하지 않았다. 읽은 것은 저장소의 SQL뿐이다. 마이그레이션과 `schema.sql`이 실제 DB와 같은지는 모른다.
- DB 로캘(`\s` 판정, 지적 1), Realtime 게시 여부, Supabase 허용 리다이렉트 주소 설정은 확인하지 않았다.
- `lib/ai/draft.ts`(OpenRouter 호출), `components/`, `app/login`, `app/layout.tsx`, `components/Footer.tsx`, `data-testid` 철자 전체 점검은 이번 범위가 아니라 읽지 않았다. `data-testid`는 읽은 파일 안에서만 보았고 철자 오류는 보이지 않았다. `leave-count`는 응시 목록에 있다(`AttemptList.tsx:32`).
- 브라우저에서 화면 이탈 횟수를 실제로 세는 방식(지적 6)은 실행해 보지 않았다.

## 2. 지적별 직접 확인 (클로드가 직접 명령으로 확인)

판정은 「확인됨」, 「반증됨」, 「확인 못 함」 가운데 하나다. 지적 안에 여러 주장이 있으면 나눠 적었다. DB 시험은 모두 Supabase MCP의 읽기 전용 SELECT이고, 문항 행은 `row(…)::public.qz_questions`로 질의 안에서만 만들었다(아무 테이블에도 쓰지 않음, 이름이나 학번 없음).

| 지적 | 판정 | 근거 |
|---|---|---|
| 1-가 U+00A0, U+2007, U+202F만으로 채운 판단 기준과 출처가 통과 | **반증됨** | [검증 1a] 세 글자 모두 `norm_ws(...) = ''`가 true. [검증 1b] t1(NBSP 판단 기준)은 「최상급 표현… 판단 기준이 필요합니다」로 막힘, t3(NBSP 출처)은 「근거의 출처가 비어 있습니다」로 막힘. 에이전트가 걱정한 로캘 문제는 없음 |
| 1-나 U+2800(점자 빈칸)과 U+E0100(변이 선택자 보충)만으로 채운 판단 기준과 출처가 통과 | **확인됨** | [검증 1a] 두 글자는 `norm_ws(...) = ''`가 false. [검증 1b] t2(점자 빈칸 판단 기준), t5(점자 빈칸 출처), t6(U+E0100 판단 기준) 모두 `approval_problem`이 NULL(문제 없음)을 돌려줌 |
| 2 읽기 실패 시 빈 응시 화면과 빈 답안 제출 | **확인 못 함**(코드 사실만 확인됨) | [검증 2a] `page.tsx`에 `error`를 읽는 줄이 없음(출력 없음), [검증 2b] `q.data ?? []`가 그대로 있음. `qz_submit`의 검사 조건은 빈 배열 `[]`을 막지 않음(`006_reads.sql:34-66`, 모든 `exists`가 false). 그러나 DB 함수가 실제로 실패하는 상황을 만들 수 없어 화면 동작은 재현하지 않음 |
| 3 한 글자 근거 문장이 통과 | **확인됨** | [검증 3] 자료에 들어 있는 한 글자 「은」을 근거 문장으로 준 문항이 `approval_problem`에서 NULL(t7). 대조로 빈 근거는 「근거 문장이 비어 있습니다」(t8). 공고 2.5절 3번은 최소 길이를 요구하지 않아 공고 위반은 아님 |
| 4 승인 단계에 개수 상한이 없음 | **확인됨** | [검증 4] `qz_approve_question`(`004_questions.sql:200-228`) 안에 `count`가 없음(출력 없음). 개수 검사는 `005_attempts.sql:37-40`뿐. 공고 위반은 아님 |
| 5 응시 시작이 대회 행을 잠그지 않음 | **확인 못 함**(코드 사실만 확인됨) | [검증 5] `qz_start_attempt`(`005:6-65`)에 `for update`가 없음. 시작 시각 경계의 동시 요청은 재현하지 않음 |
| 6 새로 고침에서도 이탈이 오름 | **확인 못 함** | [검증 6] `lib/leave.ts`, `AttemptPanel.tsx`, `tests/unit/leave.test.ts`에 `pagehide`나 `beforeunload` 구분이 없음. 단위 시험 8개는 hidden, blur, focus 순서만 다룸. 실제 브라우저에서 새로 고침 때 요청이 가는지는 응시자 로그인이 필요해 안 돌림 |
| 7 순위표 React 키가 겹칠 수 있음 | **확인됨**(코드) | [검증 7] `Leaderboard.tsx:24`의 키가 `` `${r.rank}-${r.display_name}` ``이고 `AttemptList.tsx:26`도 이름을 씀. 이름 유일 제약이 없음([검증 7b]: `qz_profiles`의 인덱스는 기본키 `user_id`뿐). 지금 DB에는 같은 이름이 0개라 화면에서 겹친 적은 없음 |
| 8 문항 저장이 한 번에 처리되지 않음 | **확인됨**(코드) | [검증 8] `questions.ts:55-62`에서 `qz_save_source`를 먼저 부르고 그다음 `qz_save_question`을 부름. 둘째가 실패해도 첫째는 남음 |
| 9 출제자는 다른 출제자의 대회에도 응시 못 함 | **확인됨**(코드, 이미 기록한 결정) | [검증 9] `005:22-25`가 `player`가 아니면 모두 막음. 이 결정은 `docs/PRD.md:288`(F7-6)과 `docs/PRD.md:473`(D12 「공고는 자기 대회만 금지」)에 기록되어 있음. 공고 2.1절 3번과 다르므로 보고서의 「공고와 다르게 한 것」에 따로 적어야 함(이 파일에서는 적지 않음) |

### 검증 원문 (옮겨 씀)

[검증 1a] `select norm_ws(u) = '' …` 각 글자 한 개씩
```
U+0020 일반 공백(대조)      blank_after_norm_ws true
U+00A0 줄바꿈 없는 공백     true
U+2007 숫자 너비 공백       true
U+200B 폭 없는 공백         true
U+202F 좁은 줄바꿈 없는 공백 true
U+2800 점자 빈칸            false
U+3000 전각 공백            true
U+E0100 변이 선택자 보충    false
```
[검증 1b] `qz_private.approval_problem(row(…)::public.qz_questions, '서울은 한국의 도시이다. 부산도 도시이다.')`, 본문에 「가장」이 든 문항, 나머지 조건은 모두 맞춤
```
t0 판단 기준 ''(빈 문자열, 대조)  → 최상급 표현(가장, 최초, 최고, 제일, 최대, 최소)이 있어 판단 기준이 필요합니다.
t1 판단 기준 U+00A0              → 최상급 표현(가장, 최초, 최고, 제일, 최대, 최소)이 있어 판단 기준이 필요합니다.
t2 판단 기준 U+2800              → null   (문제 없음, 승인 조건 통과)
t3 출처 U+00A0                   → 근거의 출처가 비어 있습니다.
t5 출처 U+2800                   → null   (문제 없음, 승인 조건 통과)
t6 판단 기준 U+E0100             → null   (문제 없음, 승인 조건 통과)
```
[검증 3] 같은 자료, 본문에 최상급 없음
```
t7 근거 문장 '은'(자료에 있는 한 글자) → null
t8 근거 문장 ''(대조)                   → 근거 문장이 비어 있습니다.
```
(처음에 근거를 「는」으로 시험했으나 그 글자가 이 자료에 없어 「근거 문장이 자료에 없습니다」가 나왔다. 시험 입력의 잘못이라 「은」으로 다시 시험했고 위 결과를 썼다.)
[검증 7b] `pg_indexes`: `CREATE UNIQUE INDEX qz_profiles_pkey ON public.qz_profiles USING btree (user_id)`, 같은 `display_name` 개수 0
[검증 9c] 공고 `docs/기말 과제 공고 261204.md:105`: 「출제자는 자기가 만든 대회에 응시할 수 없음」. 채점용 계정은 출제자 2, 응시자 3(881, 890줄).

## 3. 요약

- 지적 9건: 확인됨 6(1의 일부, 3, 4, 7, 8, 9), 반증됨 1(1의 일부), 확인 못 함 3(2, 5, 6의 재현 부분). 지적 1은 두 주장으로 갈려 한쪽은 반증, 한쪽은 확인이다.
- 코드를 고치지 않았다. 이 파일은 지적과 확인 결과만 적는다.
