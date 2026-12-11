<!-- 2026-12-11 18:46 KST -->

# 퀴즈 대회 웹 앱 구현 계획

> **에이전트 작업자에게:** 반드시 superpowers:subagent-driven-development(추천) 또는 superpowers:executing-plans로 이 계획을 작업 단위로 실행한다. 단계는 체크박스(`- [ ]`)로 추적한다.

**목표:** 공고 2장 규칙을 DB가 지키는 퀴즈 대회 웹 앱을 Vercel에 배포하고, 채점 프로그램이 기본 기능 8가지를 멈추지 않고 시험할 수 있게 한다.

**구조:** 쓰기는 `public` 스키마의 SECURITY DEFINER 함수(`qz_*`)로만 하고, 읽기는 RLS와 읽기 함수로 제한한다. Next.js 서버는 사용자 토큰으로 이 함수와 테이블을 부르고, 브라우저에는 필요한 데이터만 보낸다. 시간 판정은 모두 DB의 `now()`로 한다.

**기술:** Next.js(App Router, TypeScript), `@supabase/ssr`, `@supabase/supabase-js`, Supabase Postgres(RLS, plpgsql), Vitest, OpenRouter `chat/completions`, Vercel, Playwright MCP, Supabase MCP.

**설계:** `docs/DESIGN.md`(어떻게), `docs/PRD.md`(무엇과 완료 기준 F1~F13, 허점 시나리오 H1~H25, 결정 D1~D31). 실행하는 사람은 이 계획과 두 문서를 함께 읽는다. 요구사항 원본은 `docs/기말 과제 공고 261204.md`이다.

## 전체 제약

- 테이블과 함수 이름은 `qz_`로 시작한다. 보조 함수는 `qz_private` 스키마에 둔다. 공고 2.7.3항의 테이블과 열 이름(`qz_profiles.user_id, display_name, role` 등)은 그대로 쓴다.
- 모든 `qz_` 테이블에 RLS를 켜고, anon과 authenticated의 테이블 쓰기 권한은 모두 회수한다. 쓰기 함수는 `SECURITY DEFINER`, `SET search_path = ''`, `REVOKE EXECUTE ... FROM PUBLIC, anon`, `GRANT EXECUTE ... TO authenticated`로 만든다.
- 함수가 막을 때는 `RAISE EXCEPTION 'QZ_BLOCKED:<한국어 까닭>'`을 쓰고, 화면은 `result`에 「막힘: <까닭>」을 보인다.
- 시각 판정은 DB의 `now()`로만 한다. 시작 시각 하한은 `date_trunc('minute', now())`, 대회 길이는 6분 이상 24시간 이하, 제한 시간은 `interval '5 minutes'`, 정답 공개 시각은 `ends_at + interval '5 minutes'`, 지각은 `submitted_at > started_at + interval '5 minutes'`이다.
- `contest-starts`, `contest-ends`는 `datetime-local`이고, 오프셋 없는 값은 한국 시각(`+09:00`)으로 읽는다.
- 브라우저로 가는 환경 변수는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA`뿐이다. `SUPABASE_SECRET_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`은 서버에만 둔다. `.env` 파일은 열거나 출력하지 않는다.
- data-testid는 공고 2.6.11항 목록의 이름만 쓴다. 배치는 DESIGN 7장과 PRD 7절을 따른다.
- `result`의 첫 낱말: 제출 「제출」, 지각 「지각」, 막힘 「막힘」, AI 실패 「실패」. 그 밖의 결과는 이 네 낱말로 시작하지 않는다(「저장함」, 「승인함」).
- 화면 문구는 한국어이고, 열거에는 가운뎃점 대신 쉼표를 쓰며, 완결된 문장은 마침표로 끝낸다. `submitter`는 「1947 송민서」이다.
- 실제 사람의 이름, 학번, 비밀 값은 코드, 시험 데이터, 문서, 커밋에 쓰지 않는다. 시험 계정 이메일은 `@example.test` 도메인, 표시 이름은 「시험출제자A」 같은 꾸민 이름을 쓴다.
- 새로 만드는 파일은 첫 줄에 생성 일시 주석(`2026-12-11 18:46 KST` 형식)을 넣는다. 시각은 PowerShell `[System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'Korea Standard Time').ToString('yyyy-MM-dd HH:mm')`로 확인한다.
- 코드는 12/13(일) 22:00에 동결한다. 12/14는 README, 보고서, 문서만 고친다.

## 검토 초점

이 다섯 가지는 사양이 직접 말하지 않지만 채점 프로그램이나 사람이 실제로 부딪힐 가능성이 크다. 각각 담당 작업에 시험을 넣었다.

1. 채점 프로그램이 지금 이 분의 시각(`datetime-local`)을 시작 시각으로 넣음 → 개최가 성공해야 함(작업 4, `creates contest starting in the current minute`).
2. `start-attempt`를 두 번 빨리 누르거나 두 요청이 동시에 옴 → 응시는 1개만 생기고, 두 번째는 「막힘」(작업 6, `concurrent starts create one attempt`).
3. `submit-answers`를 두 번 빨리 누름 → 첫 결과 「제출」이 「막힘」으로 덮이지 않아야 함. 화면은 처리 중에 단추를 다시 보내지 않음(작업 8, 6단계의 두 번 누르기 확인).
4. 근거 문장을 복사할 때 줄바꿈이 CRLF나 공백 여러 개로 바뀜 → 승인되어야 함(작업 5, `approves evidence that differs only in whitespace`).
5. 제한 시간이 지나 대회 화면으로 다시 들어옴(첫 화면, `contest-link` 경로) → 문항과 선택지가 보이고 제출하면 「지각」(작업 11, 2단계).

---

## 공통 절차

모든 작업은 아래 두 절차를 따른다. 작업마다 반복해 적지 않고 「절차 E」, 「절차 F」로 가리킨다.

### 절차 E: 증거 남기기 (비밀 값 가리기 포함)

1. 같은 터미널에서 `git log -1 --oneline`을 먼저 실행하고, 이어서 시험 명령을 실행한다.
2. 출력은 반드시 가리기 스크립트를 거쳐 저장한다. 직접 붙여 넣지 않는다.

```bash
# Git Bash의 date는 UTC를 돌려주므로 한국 시각은 PowerShell로 얻는다
ts=$(powershell -NoProfile -Command "[System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'Korea Standard Time').ToString('yyyyMMdd-HHmm')" | tr -d '\r')
f="tests/evidence/${ts}-<주제>.md"
{ echo '> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.'; echo '```'; git log -1 --oneline; echo '$ <시험 명령>'; <시험 명령> 2>&1; echo '```'; } | node tests/redact.mjs > "$f"
```

3. 가리는 것: `access_token`, `refresh_token`, `Authorization: Bearer` 값, `Cookie`, `Set-Cookie`, `sb-...-auth-token` 값, 비밀번호, OpenRouter 키(`sk-or-`), Supabase secret 키(`sb_secret_`), JWT 모양 문자열(`eyJ`로 시작하고 점이 2개). publishable 키와 프로젝트 주소는 가리지 않아도 된다.
4. 커밋하기 전에 비밀 값 검색을 하고, 출력이 없어야 한다. 이 명령과 출력도 증거 파일에 덧붙인다.

```bash
git grep -nE 'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.|sk-or-v1-[0-9a-f]{16,}|sb_secret_[A-Za-z0-9_-]{16,}|(access|refresh)_token"\s*:\s*"[A-Za-z0-9._-]{8,}' -- tests docs
```

5. `docs/EVIDENCE.md`에 한 줄 대장을 더한다: 날짜와 시각, 커밋 앞 7자리, 세션 이름, 원문 파일 경로, 캡처 파일 이름(캡처는 `tests/evidence/captures/`에 둠), 무엇을 확인했는지. 시각은 위의 PowerShell 명령으로 얻은 한국 시각을 쓴다.
6. 배포 앱 시험은 Playwright MCP로 하고, 캡처에 화면 아래 `build-sha`가 보이게 한다. 개발자 도구의 Cookie, Authorization 헤더를 펼친 채 찍지 않고, 비밀번호 칸에 값이 보이게 찍지 않는다.
7. 「확인했다」, 「통과했다」, 「막았다」는 이 절차로 남긴 원문이 있을 때만 쓴다. 실행하지 않았으면 「확인하지 않음」이라고 쓴다.

### 절차 F: 클로드의 결과가 실제와 다를 때

1. 고치기 전 상태를 그대로 커밋한다(`git commit -m "chore: 고치기 전 상태 기록 (<무엇>)"`).
2. 클로드나 에이전트의 잘못된 보고가 보이는 대화 화면을 캡처한다(세션 이름, 시각).
3. 고치기 전 상태에서 절차 E로 실패 출력을 남긴다.
4. 그 규칙을 클로드에게 알린 곳을 적는다(예: 「커밋 1816602의 공고 2.2절 3번」).
5. 고치고 커밋한 뒤, 같은 시험을 다시 실행해 절차 E로 남긴다.
6. `docs/EVIDENCE.md`에 가, 나, 다(공고 3.3절 5번)를 채운다. 실제로 일어난 일만 적는다.

---

## 파일 구조

```
app/
  layout.tsx                      공통 틀: Header, Footer
  page.tsx                        첫 화면: 대회 목록, 로그인 칸, 개최 칸
  login/page.tsx                  로그인 칸
  auth/callback/route.ts          OAuth 코드 교환
  onboarding/page.tsx             역할 고르기
  contests/[id]/page.tsx          대회 화면(구역 고르기만)
  contests/[id]/_components/
    ContestInfo.tsx               정보와 시각
    Leaderboard.tsx               순위표
    SetterPanel.tsx               자료, 문항 양식, 초안 카드 (client)
    AttemptList.tsx               응시 목록과 leave-count
    StartAttempt.tsx              start-attempt 단추 (client)
    AttemptPanel.tsx              응시 구역 (client)
    MyAnswers.tsx                 내 답안
  actions/
    auth.ts                       login, loginWithGithub, logout, chooseRole
    contests.ts                   createContest, updateContest
    questions.ts                  saveSource, saveQuestion, deleteQuestion, approveQuestion, aiDraft
    attempts.ts                   startAttempt, submitAnswers, recordLeave
components/
  Header.tsx  Footer.tsx  LoginForm.tsx  ContestForm.tsx  ResultBox.tsx
lib/
  supabase/server.ts  supabase/browser.ts   클라이언트 만들기
  kst.ts                          한국 시각 읽기와 표시
  result.ts                       DB 오류를 result 문구로
  sha.ts                          build-sha 앞 7자리
  leave.ts                        화면 이탈 세기
  answers.ts                      localStorage 답 보관
  ai/draft.ts                     OpenRouter 호출과 응답 검사
  types.ts                        함수가 돌려주는 행의 타입
proxy.ts (또는 middleware.ts)     세션 쿠키 갱신(Next 버전에 맞춤)
db/migrations/001_tables.sql ... 006_reads.sql
db/schema.sql                     마감 판 내보내기(작업 15)
scripts/seed-accounts.mjs         채점용 계정 5개
tests/
  redact.mjs  redact.test.ts      비밀 값 가리기
  unit/*.test.ts                  순수 함수 시험
  db/helpers.ts                   DB 시험 도우미
  db/setup-test-users.mjs         시험 계정 6개
  db/*.test.ts                    DB 규칙 시험(실제 프로젝트)
  attacks/*.mjs                   REST 직접 요청 시험(H1~H25)
  evidence/                       증거 원문
docs/EVIDENCE.md                  증거 대장
```

---

## 작업 0: 사용자가 미리 할 일 (코드 없음)

- [ ] Supabase MCP가 이 세션에서 shopping-list-ch8 프로젝트에 연결되어 있다. 확인: MCP로 `list_tables`를 부르면 기존 장보기 테이블 목록이 나온다.
- [ ] Vercel에 깃허브 저장소 `quiz-contest-final`을 연결하고 Production 브랜치를 `main`으로 둔다. 「Automatically expose System Environment Variables」를 켠다.
- [ ] Vercel 환경 변수(Production, Preview, Development)에 아래 값만 넣는다. `SUPABASE_SECRET_KEY`는 앱 실행에 쓰지 않으므로 Vercel에 넣지 않고 로컬 `.env.local`에만 둔다: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL`.
- [ ] 로컬 `.env.local`에 같은 값과 `TEST_USER_PASSWORD`, 채점용 계정 비밀번호 5개(`GRADER_PW_SETTER1` ~ `GRADER_PW_PLAYER3`)를 넣는다. `.gitignore`에 `.env*.local`이 있음을 확인한다.
- [ ] Supabase Auth의 Redirect URLs에 `http://localhost:3000/**`와 `https://<배포 주소>/**`를 더한다. Site URL과 이메일 확인 설정은 장보기 앱과 같이 쓰므로 바꾸지 않는다.

---

## 작업 1: Next.js 틀, 공통 틀, 증거 도구 (12/11 밤)

**파일:**
- 만듦: `package.json` 등 create-next-app 산출물, `app/layout.tsx`, `components/Footer.tsx`, `components/Header.tsx`, `lib/sha.ts`, `vitest.config.ts`, `tests/redact.mjs`, `tests/redact.test.ts`, `tests/unit/sha.test.ts`, `docs/EVIDENCE.md`

**인터페이스:**
- 만듦: `shortSha(sha?: string): string` (7자, 없으면 `'local'`), `redact(text: string): string` (`tests/redact.mjs`가 내보내고, 명령줄로 부르면 표준 입력을 가려 표준 출력으로 냄)

- [ ] **1단계: 고치기 전 상태 커밋.** `git status`가 깨끗한지 본다.
- [ ] **2단계: 틀 만들기.** 현재 최신 Next.js로 TypeScript, App Router, ESLint 틀을 만들고 `vitest`, `@supabase/ssr`, `@supabase/supabase-js`를 설치한다. Next.js와 `@supabase/ssr`의 현재 문서(Context7 또는 공식 문서)로 쿠키 처리와 `middleware`/`proxy` 이름을 확인한다.
- [ ] **3단계: 실패하는 시험 쓰기**

```ts
// tests/unit/sha.test.ts
test('shortSha cuts to 7 chars', () => expect(shortSha('4fc72a9abcdef')).toBe('4fc72a9'));
test('shortSha falls back to local', () => expect(shortSha(undefined)).toBe('local'));

// tests/redact.test.ts
test('masks bearer token', () =>
  expect(redact('Authorization: Bearer eyJhbGc.eyJzdWI.sig')).toBe('Authorization: Bearer [가림]'));
test('masks json tokens', () =>
  expect(redact(JSON.stringify({ access_token: 'abc', refresh_token: 'def' })))
    .toBe('{"access_token":"[가림]","refresh_token":"[가림]"}'));
test('masks cookies', () =>
  expect(redact('Set-Cookie: sb-abc-auth-token=xyz; Path=/')).toBe('Set-Cookie: [가림]'));
test('masks openrouter and secret keys', () =>
  expect(redact(`k=${'sk-or-'}v1-123 s=${'sb_secret_'}456`)).toBe('k=[가림] s=[가림]'));
// 가짜 값도 비밀 값 검색(절차 E 4번)에 걸리지 않게 키 모양 글자를 조각내어 쓴다(2026-12-11 고침).
test('masks password fields', () =>
  expect(redact('{"password":"hunter2"}')).toBe('{"password":"[가림]"}'));
test('keeps publishable key and status lines', () =>
  expect(redact('HTTP/1.1 401 sb_publishable_xyz')).toBe('HTTP/1.1 401 sb_publishable_xyz'));
```

- [ ] **4단계: 실행해 실패 확인.** `npx vitest run tests/unit/sha.test.ts tests/redact.test.ts` → 함수가 없어 FAIL.
- [ ] **5단계: 구현.** `lib/sha.ts`, `tests/redact.mjs`. `Cookie`/`Set-Cookie`는 줄 끝까지 값을 가린다.
- [ ] **6단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **7단계: 공통 틀.** `Footer`는 `<span data-testid="build-sha">{shortSha(process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA)}</span>`와 `<span data-testid="submitter">1947 송민서</span>`를 나란히 둔다. `Header`는 첫 화면 링크(로그인 상태 표시와 `logout`은 작업 3에서 채움). `docs/EVIDENCE.md`는 대장 표 머리만 둔다.
- [ ] **8단계: 커밋하고 푸시.** Vercel 배포가 끝나면 Playwright MCP로 배포 주소 첫 화면을 열어 `build-sha`가 커밋 앞 7자리와 같은지 보고 캡처한다(절차 E).

---

## 작업 2: DB 테이블, 권한, RLS (12/11 밤)

**파일:**
- 만듦: `db/migrations/001_tables.sql`, `tests/db/helpers.ts`, `tests/db/setup-test-users.mjs`, `tests/db/rls.test.ts`

**인터페이스:**
- 만듦(테이블): DESIGN 5.1절의 `qz_profiles`, `qz_contests`, `qz_sources`, `qz_questions`, `qz_attempts`, `qz_attempt_items`, `qz_responses`와 그 제약
- 만듦(보조 함수): `qz_private.is_contest_setter(contest_id uuid) returns boolean`, `qz_private.is_attempt_owner(attempt_id uuid) returns boolean` (SECURITY DEFINER, 정책에서 씀)
- 만듦(시험 도우미, `tests/db/helpers.ts`):
  - `admin(): SupabaseClient` (secret 키, 시험 준비 전용)
  - `anonClient(): SupabaseClient`
  - `asUser(key: 'setterA'|'setterB'|'playerA'|'playerB'|'playerC'|'norole'): Promise<SupabaseClient>`
  - `userId(key): Promise<string>`
  - `expectBlocked(p: PromiseLike<{error: any}>, reason?: string): Promise<void>` (error 메시지에 `QZ_BLOCKED`, 이유가 있으면 그 글도 포함)
  - `expectDenied(p): Promise<void>` (권한 오류 또는 빈 결과)
- 시험 계정(`setup-test-users.mjs`, 이미 있으면 건너뜀): `qz-test-setter-a@example.test`(「시험출제자A」, setter), `qz-test-setter-b@example.test`(「시험출제자B」, setter), `qz-test-player-a|b|c@example.test`(「시험응시자A~C」, player), `qz-test-norole@example.test`(프로필 없음). 비밀번호는 `TEST_USER_PASSWORD` 환경 변수.

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
// tests/db/rls.test.ts
test('anon reads contests', async () => {
  const { error } = await anonClient().from('qz_contests').select('id,title,starts_at,ends_at');
  expect(error).toBeNull();
});
test.each(['qz_profiles','qz_sources','qz_questions','qz_attempts','qz_attempt_items','qz_responses'])
  ('anon cannot read %s', async (t) => {
    const { data, error } = await anonClient().from(t).select('*');
    expect(error !== null || data!.length === 0).toBe(true);
  });
test.each(['qz_profiles','qz_contests','qz_sources','qz_questions','qz_attempts','qz_attempt_items','qz_responses'])
  ('authenticated cannot insert into %s', async (t) => {
    const c = await asUser('playerA');
    const { error } = await c.from(t).insert({});
    expect(error).not.toBeNull();
  });
test('player cannot update own role', async () => {
  const c = await asUser('playerA');
  await c.from('qz_profiles').update({ role: 'setter' }).eq('user_id', await userId('playerA'));
  const { data } = await admin().from('qz_profiles').select('role').eq('user_id', await userId('playerA')).single();
  expect(data!.role).toBe('player');
});
test('profiles: only own row', async () => {
  const c = await asUser('playerA');
  const { data } = await c.from('qz_profiles').select('user_id');
  expect(data!.map(r => r.user_id)).toEqual([await userId('playerA')]);
});
test('no email column is exposed through profiles', async () => {
  const c = await asUser('playerA');
  const { data } = await c.from('qz_profiles').select('*');
  expect(JSON.stringify(data)).not.toContain('@');
});
```

- [ ] **2단계: 실행해 실패 확인.** `node tests/db/setup-test-users.mjs` 실패(테이블 없음) 또는 `npx vitest run tests/db/rls.test.ts` FAIL.
- [ ] **3단계: `001_tables.sql` 쓰기.** DESIGN 5.1절 테이블과 제약(choices 길이 4, correct_choice 1~4, 길이 6분~24시간 CHECK, UNIQUE(contest_id, player_id)), `ENABLE ROW LEVEL SECURITY`, `REVOKE ALL ... FROM anon, authenticated`, DESIGN 5.2절 표의 SELECT 권한과 정책, `qz_private` 스키마와 보조 함수, `ALTER DEFAULT PRIVILEGES`로 이후 함수의 PUBLIC 실행 권한 회수.
- [ ] **4단계: 고치기 전 커밋 뒤 Supabase MCP `apply_migration`으로 적용.** 이 대화 화면을 보고서 3.3절 4번(「테이블과 접근 설정을 확인」) 후보로 캡처한다. 적용 뒤 MCP로 `qz_` 테이블의 RLS 상태와 권한을 조회해 남긴다.
- [ ] **5단계: 시험 계정 만들고 시험 실행.** `node tests/db/setup-test-users.mjs` 뒤 `npx vitest run tests/db/rls.test.ts` → PASS.
- [ ] **6단계: 절차 E**(주제 `rls`), 커밋하고 푸시.

---

## 작업 3: 로그인, 역할 고르기, 채점용 계정 (12/11 밤)

**파일:**
- 만듦: `db/migrations/002_profiles.sql`, `lib/supabase/server.ts`, `lib/supabase/browser.ts`, `proxy.ts`(또는 `middleware.ts`), `app/actions/auth.ts`, `app/login/page.tsx`, `components/LoginForm.tsx`, `app/auth/callback/route.ts`, `app/onboarding/page.tsx`, `components/ResultBox.tsx`, `lib/result.ts`, `scripts/seed-accounts.mjs`, `tests/db/profiles.test.ts`, `tests/unit/result.test.ts`
- 고침: `components/Header.tsx`, `app/page.tsx`

**인터페이스:**
- 만듦(DB): `qz_choose_role(p_display_name text, p_role text) returns void`
- 만듦(TS):
  - `createClient(): Promise<SupabaseClient>` (`lib/supabase/server.ts`, 사용자 쿠키와 publishable 키)
  - `getViewer(): Promise<{ userId: string | null; profile: { display_name: string; role: 'setter'|'player' } | null }>` (`lib/supabase/server.ts`)
  - `toResultMessage(error: { message?: string } | null): string` (`lib/result.ts`)
  - `type ActionResult = { result: string }`, 모든 Server Action이 이것을 돌려줌
  - Server Action: `login(prev: ActionResult, form: FormData)`, `loginWithGithub()`, `logout()`, `chooseRole(prev: ActionResult, form: FormData)`
  - `<ResultBox text={string} />` → `<p data-testid="result" role="status">`

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
// tests/db/profiles.test.ts
test('norole user chooses role once', async () => {
  const c = await asUser('norole');
  expect((await c.rpc('qz_choose_role', { p_display_name: '시험무역할', p_role: 'player' })).error).toBeNull();
  await expectBlocked(c.rpc('qz_choose_role', { p_display_name: '다른이름', p_role: 'setter' }));
});
test('rejects invalid role, empty or long name, and names with @', async () => { /* role 'admin', '', 31자, 'a@b.c' 이름 → 모두 QZ_BLOCKED */ });
test('anon cannot execute qz_choose_role', async () => {
  const { error } = await anonClient().rpc('qz_choose_role', { p_display_name: 'x', p_role: 'player' });
  expect(error).not.toBeNull();
});
// afterAll: admin()으로 norole 프로필 행을 지워 다음 실행에 대비

// tests/unit/result.test.ts
test('maps blocked', () => expect(toResultMessage({ message: 'QZ_BLOCKED:이미 역할을 골랐습니다.' })).toBe('막힘: 이미 역할을 골랐습니다.'));
test('hides other db errors', () => expect(toResultMessage({ message: 'duplicate key value' })).toBe('막힘: 처리하지 못했습니다.'));
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/db/profiles.test.ts tests/unit/result.test.ts` → FAIL.
- [ ] **3단계: 구현.** `002_profiles.sql`(MCP 적용, 고치기 전 커밋 먼저), `lib/result.ts`.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **5단계: 화면 구현.**
  - `LoginForm`: `login-email`, `login-password`(type password), `login-submit`, `login-github`. 첫 화면(로그아웃 상태)과 `/login`에 같은 컴포넌트를 둔다. 실패하면 `result`에 「막힘: 이메일이나 비밀번호가 맞지 않습니다.」
  - `loginWithGithub`: `redirectTo`는 요청의 origin + `/auth/callback`
  - `/auth/callback`: 코드 교환 뒤 프로필이 없으면 `/onboarding`, 있으면 `/`. `next` 값은 `/`로 시작하고 `//`로 시작하지 않을 때만 따른다
  - `Header`: 로그인했으면 표시 이름과 `logout`
  - 프로필 없는 로그인 사용자가 쓰기 화면에 오면 `/onboarding`으로 보낸다
- [ ] **6단계: 채점용 계정.** `scripts/seed-accounts.mjs`는 공고 4.2절 1번 표의 이메일과 표시 이름, 환경 변수 `GRADER_PW_*`의 비밀번호로 `auth.admin.createUser({ email, password, email_confirm: true })`를 하고, `qz_profiles`에 역할(setter 2, player 3)을 넣는다. 이미 있으면 건너뛰고 비밀번호는 출력하지 않는다. 사용자가 직접 `node scripts/seed-accounts.mjs`를 실행한다.
- [ ] **7단계: 로컬 확인.** `npm run dev`로 시험 계정 로그인, 로그아웃, 무역할 계정의 역할 고르기를 Playwright MCP로 확인한다(절차 E, 주제 `login`).
- [ ] **8단계: 커밋하고 푸시.** 배포 앱에서 채점용 계정 1개로 로그인되는지 확인한다. 깃허브 로그인은 작업 10에서 배포 주소로 확인한다.

---

## 작업 4: 대회 개최와 수정 (12/12 오전)

**파일:**
- 만듦: `db/migrations/003_contests.sql`, `lib/kst.ts`, `app/actions/contests.ts`, `components/ContestForm.tsx`, `tests/unit/kst.test.ts`, `tests/db/contests.test.ts`
- 고침: `app/page.tsx`(목록과 개최 칸), `tests/db/helpers.ts`

**인터페이스:**
- 만듦(DB): `qz_create_contest(p_title text, p_starts_at timestamptz, p_ends_at timestamptz) returns uuid`, `qz_update_contest(p_id uuid, p_title text, p_starts_at timestamptz, p_ends_at timestamptz) returns void`
- 만듦(TS): `parseKstInput(value: string): string` (오프셋 없는 `YYYY-MM-DDTHH:mm`에는 `:00+09:00`을 붙이고, 오프셋이 있으면 그대로, 형식이 틀리면 Error), `formatKst(iso: string): string` (`2026-12-15 09:00` 형식, `Asia/Seoul`), `contestStatus(startsAt: string, endsAt: string, nowIso: string): '시작 전'|'진행 중'|'끝남'`
- 만듦(Server Action): `createContest(prev, form)` → 성공하면 `/contests/<id>`로 이동, `updateContest(prev, form)`
- 만듦(시험 도우미): `makeContest(setter: SupabaseClient, opts?: { startsInMin?: number; durationMin?: number }): Promise<string>` (기본 10분 뒤 시작, 30분 길이), `shiftContest(id: string, minutesBack: number): Promise<void>` (admin으로 starts_at, ends_at을 함께 앞당겨 「시간이 흐른 것」을 흉내 냄)

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
// tests/unit/kst.test.ts
test('reads datetime-local as KST', () => expect(parseKstInput('2026-12-15T09:00')).toBe('2026-12-15T09:00:00+09:00'));
test('keeps explicit offset', () => expect(parseKstInput('2026-12-15T09:00:00+09:00')).toBe('2026-12-15T09:00:00+09:00'));
test('rejects garbage', () => expect(() => parseKstInput('내일')).toThrow());
test('formats in Seoul', () => expect(formatKst('2026-12-15T00:00:00Z')).toBe('2026-12-15 09:00'));

// tests/db/contests.test.ts
test('setter creates contest', ...);                          // id가 돌아오고 anon 목록에 보임
test('creates contest starting in the current minute', ...);  // starts_at = 지금 분의 00초 → 성공
test('rejects start before current minute', ...);             // 지금 - 2분 → QZ_BLOCKED
test.each([[5,59/60],[24*60+1,0]])('rejects bad length', ...); // 5분 59초, 24시간 1분 → 막힘
test('accepts exactly 6 minutes and exactly 24 hours', ...);
test('player and norole cannot create', ...);                 // QZ_BLOCKED
test('anon cannot execute qz_create_contest', ...);
test('other setter cannot update', ...);
test('owner cannot update after start', async () => {         // shiftContest(id, 11) 뒤 update → QZ_BLOCKED
});
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/unit/kst.test.ts tests/db/contests.test.ts` → FAIL.
- [ ] **3단계: 구현.** `003_contests.sql`(고치기 전 커밋 뒤 MCP 적용), `lib/kst.ts`.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **5단계: 화면.** 첫 화면: 목록은 `created_at` 내림차순으로 전부(쪽 나누기 없음), 줄마다 제목, 상태, 시각, `contest-link`. 출제자에게만 `ContestForm`(`contest-title`, `contest-starts`/`contest-ends`는 `type="datetime-local"`, `contest-save`). 실패하면 `result`에 「막힘: …」.
- [ ] **6단계: 절차 E**(주제 `contests`), 커밋하고 푸시.

---

## 작업 5: 자료, 문항, 승인 (12/12 오전)

**파일:**
- 만듦: `db/migrations/004_questions.sql`, `app/actions/questions.ts`(`aiDraft` 제외), `app/contests/[id]/page.tsx`, `app/contests/[id]/_components/ContestInfo.tsx`, `SetterPanel.tsx`, `tests/db/questions.test.ts`
- 고침: `tests/db/helpers.ts`

**인터페이스:**
- 만듦(DB):
  - `qz_save_source(p_contest_id uuid, p_body text) returns integer` (승인이 취소된 문항 수)
  - `qz_save_question(p_contest_id uuid, p_id uuid, p_body text, p_choices text[], p_correct_choice smallint, p_criterion text, p_evidence text, p_evidence_source text, p_origin text) returns uuid` (`p_id`가 NULL이면 새로 만듦, 있으면 고치고 `approved = false`)
  - `qz_delete_question(p_id uuid) returns void`
  - `qz_approve_question(p_id uuid) returns void`
  - 보조: `qz_private.norm_ws(t text) returns text` (NFC, 연속 공백을 1개로, 앞뒤 공백 제거), `qz_private.approval_problem(q qz_questions, source text) returns text` (문제가 없으면 NULL, 있으면 한국어 까닭)
- 만듦(Server Action): `saveSource`, `saveQuestion`(`source-text`에 값이 있으면 `qz_save_source`를 먼저 부름), `deleteQuestion`, `approveQuestion`
- 만듦(시험 도우미): `addQuestions(setter, contestId, n: number, opts?: { approve?: boolean }): Promise<string[]>` (자료 1개와 그 자료에서 따온 근거로 유효한 문항 n개)

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
// tests/db/questions.test.ts
test('saved question starts as draft', ...);                         // approved=false
test('approves a valid draft', ...);
test.each(['가장','최초','최고','제일','최대','최소'])
  ('blocks superlative %s in body without criterion', ...);
test('blocks superlative in a choice without criterion', ...);
test('blocks evidence not in source', ...);
test('blocks when source is empty', ...);
test('approves evidence that differs only in whitespace', ...);      // 자료에 '\r\n', 근거에 ' ' → 승인
test('blocks evidence that differs in characters', ...);             // 한 글자 바꿈 → 막힘
test('blocks blank evidence_source', ...);                           // '   ' → 막힘
test('blocks duplicate choices ignoring case and spaces', ...);      // 'Apple', ' apple ' → 막힘
test('editing approved question returns it to draft', ...);
test('source change before start unapproves only broken ones', async () => {
  // 2개 승인, 자료를 바꿔 1개의 근거만 빠지게 함 → 반환값 1, 그 1개만 approved=false
});
test('source change after start is blocked', async () => {
  // shiftContest(id, 11) 뒤 qz_save_source → QZ_BLOCKED, 자료와 승인 상태가 그대로
});
test.each(['save','delete','approve'])('%s after start is blocked', ...);
test('other setter cannot touch questions or source', ...);
test('player and anon cannot read qz_questions or qz_sources', ...);  // 빈 결과 또는 오류
test('approved cannot be set by direct update', ...);                // .update({approved:true}) → 그대로 false
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/db/questions.test.ts` → FAIL.
- [ ] **3단계: 구현.** `004_questions.sql`(고치기 전 커밋 뒤 MCP 적용). 승인 조건은 DESIGN 5.3절의 4가지 그대로.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **5단계: 출제자 화면.** DESIGN 7장 「그 대회의 출제자, 시작 전」 구역. 문항 양식은 화면에 1개, 초안 카드마다 본문 글자와 `question-approve` 1개, 승인한 카드에는 `question-approve` 없음, 「고치기」는 양식에 불러옴. 시작 뒤에는 입력 칸과 단추를 숨긴다.
- [ ] **6단계: 표지 점검.** 로컬에서 출제자로 대회 화면을 열고 공고 2.6.11항 점검 코드를 콘솔에서 실행해 ①, ② 줄을 남긴다(`git log -1 --oneline`과 함께, 절차 E 주제 `setter-testid`).
- [ ] **7단계: 절차 E**(주제 `questions`), 커밋하고 푸시.

---

## 작업 6: 응시 시작과 응시 문항 (12/12 오후)

**파일:**
- 만듦: `db/migrations/005_attempts.sql`(시작, 문항 읽기), `tests/db/attempts.test.ts`
- 고침: `tests/db/helpers.ts`

**인터페이스:**
- 만듦(DB):
  - `qz_start_attempt(p_contest_id uuid) returns uuid`
  - `qz_attempt_questions(p_attempt_id uuid) returns table(position smallint, question_id uuid, body text, choices jsonb, started_at timestamptz, deadline timestamptz, submitted boolean, leave_count int, db_now timestamptz)`. `choices`는 섞인 순서의 `[{"no": 3, "text": "…"}, …]`, 정답 없음
  - `qz_contest_summary(p_contest_id uuid) returns table(title text, starts_at timestamptz, ends_at timestamptz, approved_count int, db_now timestamptz, my_attempt_id uuid, my_state text)` (`my_state`: `'none'|'in_progress'|'submitted'`, 로그인하지 않았으면 NULL), anon에도 실행 권한
- 만듦(시험 도우미): `startedContest(n = 5): Promise<{ contestId: string }>` (setterA가 만들고 n개 승인한 뒤 `shiftContest`로 시작시킴), `shiftAttempt(attemptId: string, secondsBack: number): Promise<void>`

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
test('player starts once and gets all approved questions', ...);     // 5개, choices 4개씩, correct 없음
test('order is stored: repeated reads return the same order', ...);
test('different players get different orders (at least once in 5 tries)', ...);
test('second start is blocked even before submit', ...);
test('concurrent starts create one attempt', async () => {
  const c = await asUser('playerB');
  const r = await Promise.all([c.rpc('qz_start_attempt', p), c.rpc('qz_start_attempt', p)]);
  expect(r.filter(x => !x.error)).toHaveLength(1);
});
test('blocked before start and at/after end', ...);
test.each([4, 21])('blocked with %i approved questions', ...);
test('setter cannot start any attempt', ...);
test('norole and anon cannot start', ...);
test('other player cannot read my attempt questions', ...);          // 빈 결과 또는 QZ_BLOCKED
test('player cannot read qz_questions directly during attempt', ...);
test('direct insert into qz_attempts is denied', ...);
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/db/attempts.test.ts` → FAIL.
- [ ] **3단계: 구현.** `005_attempts.sql`(시작과 읽기 부분, 고치기 전 커밋 뒤 MCP 적용). 섞기는 `ORDER BY random()`.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **5단계: 절차 E**(주제 `attempts-start`), 커밋하고 푸시.

---

## 작업 7: 제출, 지각, 점수, 내 답안, 순위표, 화면 이탈 (12/12 오후)

**파일:**
- 만듦: `db/migrations/006_reads.sql`(제출, 이탈, 결과, 순위표, 응시 목록), `tests/db/submit.test.ts`, `tests/db/leaderboard.test.ts`

**인터페이스:**
- 만듦(DB):
  - `qz_submit(p_attempt_id uuid, p_answers jsonb) returns table(score int, is_late boolean)`. `p_answers`는 `[{"question_id": "…", "choice": 1}]`
  - `qz_record_leave(p_attempt_id uuid) returns int`
  - `qz_my_result(p_contest_id uuid) returns table(score int, is_late boolean, elapsed int, revealed boolean, position smallint, body text, my_choice_text text, correct_choice_text text)` (`correct_choice_text`는 공개 전이면 NULL)
  - `qz_leaderboard(p_contest_id uuid) returns table(rank int, display_name text, score int, elapsed int)`, anon에도 실행 권한
  - `qz_attempt_list(p_contest_id uuid) returns table(display_name text, started_at timestamptz, submitted_at timestamptz, score int, is_late boolean, leave_count int)`

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
// tests/db/submit.test.ts
test('on-time submit scores correct answers', ...);                  // 5개 중 3개 맞힘 → score 3, is_late false
test('partial answers count unanswered as wrong', ...);
test('late submit is accepted with score 0', async () => {           // shiftAttempt(id, 315) → is_late true, score 0
});
test('submit after contest end but within 5 minutes is on time', ...); // 시작 뒤 shiftContest로 종료를 지나게 함
test('second submit is blocked and responses unchanged', ...);
test('foreign question, choice 0 or 5, duplicate question are blocked', ...);
test('other player cannot submit my attempt', ...);
test('direct update of score, started_at, submitted_at, responses is denied', ...);
test('my_result hides correct answers before reveal', ...);          // correct_choice_text 모두 NULL, revealed false
test('my_result shows correct answers after reveal', ...);           // shiftContest로 ends_at+5분이 지나게
test('other players attempts and responses stay hidden after reveal', ...);
test('leave count increments by one only for own unsubmitted attempt', ...);
test('setter sees leave_count in attempt_list; others cannot', ...);

// tests/db/leaderboard.test.ts
test('excludes late and unsubmitted attempts', ...);
test('ranks ties as 1, 1, 3', async () => {
  // 세 응시를 같은 점수로 내고 admin으로 started_at/submitted_at을 맞춰 elapsed 60, 60, 90
  // → rank [1, 1, 3]
});
test('higher score beats faster time', ...);
test('elapsed is floored seconds', ...);                              // 60.9초 → 60
test('anon can read leaderboard and response has no email or user_id', async () => {
  const { data } = await anonClient().rpc('qz_leaderboard', p);
  expect(Object.keys(data![0]).sort()).toEqual(['display_name','elapsed','rank','score']);
  expect(JSON.stringify(data)).not.toContain('@');
});
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/db/submit.test.ts tests/db/leaderboard.test.ts` → FAIL.
- [ ] **3단계: 구현.** `006_reads.sql`(고치기 전 커밋 뒤 MCP 적용). 순위는 `rank() over (order by score desc, elapsed asc)`, elapsed는 `floor(extract(epoch from submitted_at - started_at))::int`.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS. 이어서 `npx vitest run tests/db`로 DB 시험 전체 → PASS.
- [ ] **5단계: 절차 E**(주제 `submit-leaderboard`), 커밋하고 푸시.

---

## 작업 8: 응시자 화면 (12/12 오후)

**파일:**
- 만듦: `app/actions/attempts.ts`, `app/contests/[id]/_components/StartAttempt.tsx`, `AttemptPanel.tsx`, `MyAnswers.tsx`, `Leaderboard.tsx`, `AttemptList.tsx`, `lib/leave.ts`, `lib/answers.ts`, `lib/types.ts`, `tests/unit/leave.test.ts`, `tests/unit/answers.test.ts`
- 고침: `app/contests/[id]/page.tsx`

**인터페이스:**
- 만듦(Server Action): `startAttempt(contestId: string): Promise<ActionResult>`, `submitAnswers(attemptId: string, answers: { question_id: string; choice: number }[]): Promise<ActionResult>` (「제출: N점」 또는 「지각: 0점으로 기록되었습니다.」), `recordLeave(attemptId: string): Promise<number>`
- 만듦(TS): `createLeaveTracker(target: { doc: Document; win: Window }, onLeave: () => void): () => void` (해제 함수 반환), `loadAnswers(attemptId: string): Record<string, number>`, `saveAnswer(attemptId: string, questionId: string, choice: number): void`

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
// tests/unit/leave.test.ts (jsdom)
test('hidden then blur counts once', ...);        // visibilitychange(hidden) + blur → onLeave 1번
test('counts again after returning', ...);        // visible/focus 뒤 다시 hidden → 2번
test('cleanup removes listeners', ...);

// tests/unit/answers.test.ts (jsdom)
test('answers survive reload via localStorage', ...);
test('keys are per attempt', ...);
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/unit/leave.test.ts tests/unit/answers.test.ts` → FAIL.
- [ ] **3단계: 구현.** `lib/leave.ts`, `lib/answers.ts`.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **5단계: 화면.** DESIGN 7장의 응시자 구역과 「모두」 구역.
  - `page.tsx`는 `qz_contest_summary`로 구역을 고른다. `my_state = 'in_progress'`면 곧바로 `AttemptPanel`을 그린다.
  - `AttemptPanel`: `attempt-question`을 position 순서로 전부, 각 안에 라디오 `answer-choice` 4개(선택지 글자만, value는 `no`). 남은 시간은 `deadline`과 `db_now` 차이로 계산해 표시한다. 제한 시간이 지나도 문항과 `submit-answers`를 남긴다. 처리 중에는 제출을 다시 보내지 않는다(컴포넌트 안의 pending 상태로 막음. `disabled`로 금지 동작을 표시하는 것과는 다름).
  - 이탈 안내: 「응시 화면을 N번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」 (표지 없음)
  - `MyAnswers`: `my-answers` 안에 `my-score`(숫자만), 행마다 `my-answer-row`, `my-choice`, 공개 뒤에만 `correct-choice`. 공개 전에는 행 안에 「정답」, 「오답」, 「맞음」, 「틀림」, ✓를 두지 않는다.
  - `Leaderboard`: `leaderboard-row`, 안에 `rank`, `name`, `score`, `elapsed`(숫자만).
  - `AttemptList`: 출제자에게만, 행마다 `leave-count`(숫자만).
- [ ] **6단계: 로컬 흐름 확인.** Playwright MCP로 시험 계정을 써서 개최 → 문항 5개 넣고 승인 → (admin으로 시작시킴) → 응시 → 새로 고침해도 같은 순서 → `submit-answers`를 두 번 빨리 눌러도 `result`가 「제출」로 남음 → 내 답안 → 순위표 → 로그아웃 뒤 외부인 순위표. 화면마다 표지 점검 코드를 실행한다(절차 E, 주제 `player-flow`).
- [ ] **7단계: 커밋하고 푸시.**

---

## 작업 9: AI 문항 초안 (12/12 저녁)

담당 에이전트: ai-integration-specialist.

**파일:**
- 만듦: `lib/ai/draft.ts`, `tests/unit/draft.test.ts`
- 고침: `app/actions/questions.ts`(`aiDraft`), `SetterPanel.tsx`

**인터페이스:**
- 만듦(TS):
  - `type DraftInput = { body: string; choices: [string, string, string, string]; correct_choice: 1|2|3|4; criterion: string; evidence: string }`
  - `parseDrafts(raw: string): DraftInput[]` (최대 3개, 형식이 하나라도 틀리면 Error, 0개면 Error)
  - `requestDrafts(source: string, opts: { apiKey: string; model: string; timeoutMs?: number; fetchImpl?: typeof fetch }): Promise<DraftInput[]>` (기본 시간 제한 20000ms)
  - Server Action `aiDraft(contestId: string, sourceText: string): Promise<ActionResult>`: 권한과 시작 전 여부를 `qz_contest_summary`와 출제자 확인으로 먼저 본 뒤, `qz_save_source` → `requestDrafts` → 초안마다 `qz_save_question(..., p_evidence_source => '', p_origin => 'ai')`. 성공 「초안 N개를 만들었습니다.」, 실패 「실패: AI 초안을 만들지 못했습니다. 아래 칸에 문항을 직접 입력해 주세요.」

- [ ] **1단계: 실패하는 시험 쓰기**

```ts
test('parses up to three drafts', ...);
test('rejects malformed json', () => expect(() => parseDrafts('not json')).toThrow());
test('rejects a draft with 3 choices', ...);
test('rejects empty list', ...);
test('requestDrafts throws on non-2xx', ...);      // fetchImpl가 500을 돌려줌
test('requestDrafts throws on timeout', ...);      // fetchImpl가 응답하지 않음, timeoutMs 50
test('requestDrafts throws without api key', ...);
test('request body never includes the key in the prompt', ...);
```

- [ ] **2단계: 실행해 실패 확인.** `npx vitest run tests/unit/draft.test.ts` → FAIL.
- [ ] **3단계: 구현.** `lib/ai/draft.ts`. OpenRouter `https://openrouter.ai/api/v1/chat/completions`, 모델은 `OPENROUTER_MODEL`. 프롬프트는 「자료에서 그대로 따온 근거 문장」을 요구한다. 모델 id와 요청 형식은 OpenRouter 현재 문서로 확인한다.
- [ ] **4단계: 실행해 통과 확인.** 같은 명령 → PASS.
- [ ] **5단계: 화면 연결.** `ai-draft` 누르면 `result`에 결과. 실패하면 `question-body`로 포커스. 자료가 비었으면 AI를 부르지 않고 「실패: 자료가 비어 있습니다. 아래 칸에 문항을 직접 입력해 주세요.」. 라우트 `maxDuration`은 30초.
- [ ] **6단계: 로컬에서 성공 1번, 실패 1번(`OPENROUTER_MODEL`을 없는 id로 바꿔 실행) 확인.** 절차 E(주제 `ai-draft`). 키가 출력에 없는지 비밀 값 검색으로 확인한다.
- [ ] **7단계: 커밋하고 푸시.**

---

## 작업 10: 배포 앱 기본 기능 시험 (12/12 밤, 게이트 G1)

담당: qa-engineer(지적만), 메인 세션(수정).

- [ ] **1단계:** Vercel Production 배포가 최신 커밋인지 `build-sha`로 확인한다.
- [ ] **2단계: Playwright MCP로 배포 주소에서 PRD 10절 흐름을 시험 계정(`@example.test`)으로 실행한다.** 채점용 계정은 작업 14의 최종 확인에만 쓴다. 시작 시각을 지금 이 분으로 넣어 개최가 되는지도 따로 본다(검토 초점 1). 이렇게 만든 대회는 이미 시작한 대회이므로 문항을 넣으면 「막힘」이 맞다(공고 2.2절 3번, TEST-PLAN 3.2절 c). 8가지(PRD 1.2절, 공고 3.1.1항 ①~⑧)마다 통과 여부와 캡처(`build-sha` 보임)를 남긴다. 깃허브 로그인은 `login-github`를 눌러 github.com 인증 화면으로 가는지, 인증 뒤 배포 주소로 돌아오는지 본다(보고서 3.3절 7번 캡처).
- [ ] **3단계: 화면마다 표지 점검 코드 실행.** 첫 화면(로그아웃, 출제자), `/login`, 대회 화면(출제자 시작 전, 출제자 시작 뒤, 응시자 응시 전, 응시 중, 제출 뒤, 외부인). ②줄이 「없음」이어야 한다.
- [ ] **4단계: 대회 50개 확인.** admin으로 시험 대회를 50개 넘게 만든 상태에서 첫 화면에 모두 보이는지 본다. 확인한 뒤 시험 대회를 지운다.
- [ ] **5단계:** 실패한 항목은 절차 F로 고친다. 절차 E(주제 `deploy-basic`).

---

## 작업 11: 시간 규칙 시험 (12/12 밤, 작업 10과 함께)

- [ ] **1단계:** 배포 앱에서 6분짜리 대회를 1~2분 뒤 시작으로 만들고 문항 5개를 승인한다.
- [ ] **2단계:** 시험 계정으로, 시작 뒤 응시자 A가 바로 제출(「제출」), 응시자 B가 응시를 시작한 뒤 315초 기다렸다가 첫 화면 → `contest-link`로 다시 들어와 답을 골라 제출(「지각」, 검토 초점 5), 응시자 C는 종료 직전에 시작해 종료 뒤 제한 시간 안에 제출(「제출」).
- [ ] **3단계:** 정답 공개 시각 전에 내 답안에 `correct-choice`가 없고, 공개 뒤 새로 고치면 보이는지 확인한다. 순위표에 응시자 B(지각)가 없는지 확인한다.
- [ ] **4단계:** 시작 뒤 출제자 화면에 입력 칸이 없고, REST로 `qz_save_source`, `qz_save_question`을 불러도 막히는지 본다.
- [ ] **5단계:** 절차 E(주제 `time-rules`). 캡처마다 시각과 `build-sha`가 보이게 한다. 실패하면 절차 F.

---

## 작업 12: REST 직접 요청 시험 (12/13 오전)

담당: qa-engineer가 시나리오를 실행하고 보고, 메인 세션이 원문으로 다시 확인.

**파일:**
- 만듦: `tests/attacks/lib.mjs`, `tests/attacks/h01-h25.mjs`(시나리오마다 `export async function h01()` ~ `h25()` 하나씩, 그리고 TEST-PLAN 2.5절의 추가 시험 함수), `tests/attacks/run.mjs`(인자로 받은 id만, 없으면 전부 차례로 실행)

**인터페이스:**
- 만듦: `lib.mjs`의 `signIn(email): Promise<{ token: string }>`(토큰은 반환만 하고 출력하지 않음), `rest(method, path, { token?, body? }): Promise<{ status: number; body: string }>`, `report(id: string, expected: string, res)`는 `H07 기대=거부 실제=409 {"code":"P0001","message":"QZ_BLOCKED:..."}` 형식으로 한 줄을 출력한다. 출력은 가리기 전에도 토큰을 담지 않는다.

- [ ] **1단계:** PRD 11절 H1~H25를 스크립트로 쓴다. 대상은 배포 앱이 쓰는 Supabase REST(`/rest/v1/qz_...`, `/rest/v1/rpc/qz_...`)와 배포 앱의 Server Action 및 Route이고, 계정은 시험 계정과 외부인이다. 시나리오가 「관련 기본 기능이 동작하는 상태」인지 함께 출력한다(공고 3.1.1항).
- [ ] **1-2단계: TEST-PLAN 2.5절 「PLAN에 없는 시험」도 이 작업에서 함께 쓴다.** F1-4(오류 화면), F4-10과 H21(스크립트 넣기), F6-2와 F6-4~F6-6(AI 초안 승인, 거부, 길이 상한), F7-5(남은 시간), H17(모든 `qz_` 테이블 삭제 거부), H23(남의 id), H24(로그인 복귀 주소) 등. DB로 확인할 수 있는 것은 `tests/db/`에, 요청으로 확인할 것은 `tests/attacks/`에, 화면으로 확인할 것은 Playwright MCP 단계로 둔다.
- [ ] **2단계:** `node tests/attacks/run.mjs`를 실행해 절차 E(주제 `attacks`)로 남긴다. 「작업 12 이전 판」의 결과임이 보이게 `git log -1 --oneline`이 첫 줄에 있어야 한다.
- [ ] **3단계:** 막히지 않은 시나리오마다 절차 F로 고친다. 정책 수정은 클로드에게 Supabase MCP로 시키고 그 대화 화면을 캡처한다(보고서 3.3절 4번 「접근 설정을 바꾼 대화 화면」). 고친 뒤 같은 스크립트를 다시 실행해 남긴다.
- [ ] **4단계:** 커밋하고 푸시.

---

## 작업 13: 점검과 리뷰 (12/13 오후, 게이트 G2)

- [ ] **1단계:** `/quiz-rule-check` 스킬로 2장 규칙과 data-testid를 점검한다. 「어김」이나 「확인하지 않음」 항목은 실제 요청이나 화면으로 다시 확인한다.
- [ ] **2단계:** code-reviewer 에이전트로 `app/`, `lib/`, `db/migrations/`를 리뷰한다. 지적마다 실제로 재현해 보고, 받아들이거나 받아들이지 않은 근거를 `docs/EVIDENCE.md`에 적는다(보고서 3.3절 3번).
- [ ] **3단계: 비밀 값 검색.** 저장소 전체와 기록 전체를 검색하고 출력이 없어야 한다.

```bash
git grep -nE 'sk-or-v1-[0-9a-f]{16,}|sb_secret_[A-Za-z0-9_-]{16,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.' $(git rev-list --all) | head
```

배포 앱의 JS 번들과 응답에서도 `sk-or-`, `sb_secret_`를 찾아 0건인지 Playwright MCP(네트워크 응답)로 확인한다.
- [ ] **4단계:** `npx vitest run`(전체) → PASS. 절차 E(주제 `review`).
- [ ] **5단계:** 고친 것을 배포하고 작업 10의 2단계를 한 번 더 실행한다.

---

## 작업 14: 채점용 계정과 마감 판 준비 (12/13 저녁, 게이트 G3 = 22:00 코드 동결)

- [ ] **1단계:** 배포 앱에서 채점용 계정 5개 모두 로그인되고, 역할이 setter 2개, player 3개인지 확인한다(Supabase MCP로 `qz_profiles` 조회, 비밀번호는 출력하지 않음).
- [ ] **2단계: 시험 데이터 정리.** `tests/db/cleanup.mjs`를 만든다. 제목이 `[시험]`으로 시작하고 만든 사람이 시험 계정인 대회만 대상으로, 먼저 대상 목록을 출력해 눈으로 확인한 뒤 자식 행부터 지운다(`qz_responses`, `qz_attempt_items`, `qz_attempts`, `qz_questions`, `qz_sources`, `qz_contests`). `norole` 프로필 행도 지운다. 채점용 계정으로 만든 대회는 남겨도 된다. 시험 도우미 `makeContest`가 만드는 대회 제목은 `[시험]`으로 시작하게 한다.
- [ ] **3단계:** 22:00에 코드를 동결한다. 이 뒤로는 `*.md`, `docs/`, `report/`, `.claude/`, `tests/`만 고친다.

---

## 작업 15: 문서와 제출 (12/14)

- [ ] **1단계:** Supabase MCP로 현재 `qz_` 테이블, 제약, 정책, 함수를 SQL로 내보내 `db/schema.sql`에 저장한다. `db/schema.sql`은 앱 코드이므로 동결 전(12/13 22:00 전)에 커밋해 둔다. 12/14에는 내용이 DB와 같은지 다시 확인만 한다.
- [ ] **2단계:** `README.md`: 앱 주소, 역할마다 쓰는 법 3줄, 접근 제한 방식 「2가지 방식을 함께 씀」, 2.7.3항에 더한 테이블과 열(`qz_sources`, `qz_attempt_items`, `qz_questions.criterion, evidence, evidence_source, origin, created_at`, `qz_attempts.is_late, leave_count`, `qz_contests.created_at`, `qz_profiles.created_at`).
- [ ] **3단계:** 보고서(`report/`)와 `docs/EVIDENCE.md`를 맞춘다. 증거 원문은 다시 비밀 값 검색을 한다.
- [ ] **4단계:** PRD 15.3절 점검표 순서대로: `git status` 깨끗함 → `git tag final` → `git push origin main --tags` → 배포 `build-sha`가 final 커밋과 같음 → `git clone . ../제출용` → `tar -a -c -f ..\학번_저장소.zip -C ..\제출용 .` → `tar -tf ..\학번_저장소.zip | Select-String '.git/HEAD'`가 1줄 → DB 활성 확인 → 대화 기록 내보내기 → e-class 제출.

---

## 일정 요약

| 때 | 작업 | 게이트 |
|---|---|---|
| 12/11(금) 밤 | 0, 1, 2, 3 | G0: 배포 앱 로그인, 푸터, RLS |
| 12/12(토) 오전 | 4, 5 | 출제자 흐름이 로컬에서 됨 |
| 12/12(토) 오후 | 6, 7, 8 | 응시자 흐름이 로컬에서 됨 |
| 12/12(토) 저녁과 밤 | 9, 10, 11 | G1: 배포 앱에서 기본 기능 8가지 |
| 12/13(일) 오전 | 12 | 허점 시험 결과표 |
| 12/13(일) 오후 | 13 | G2: 규칙과 허점 재시험 |
| 12/13(일) 저녁 | 14, 15의 1단계 | G3: 22:00 코드 동결 |
| 12/14(월) | 15 | 제출 |

작업 4와 5의 화면, 작업 8의 화면은 서로 다른 파일을 고치므로 DB 작업과 나란히 할 수 있다. 작업 2~7의 DB 마이그레이션은 차례대로 적용한다.
