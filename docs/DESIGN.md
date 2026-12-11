<!-- 2026-12-11 18:35 KST -->

# 설계: 공정한 온라인 퀴즈 대회 웹 앱

요구사항 원본은 `docs/기말 과제 공고 261204.md`(이하 「공고」)의 2장이다. 무엇을 만들지와 완료 기준은 `docs/PRD.md`에 있고, 이 문서는 그것을 어떻게 만들지를 정한다.

## 1. 의도

- 채점 프로그램이 배포 앱에서 기본 기능 8가지(공고 3.1.1항)를 멈추지 않고 시험할 수 있어야 한다. 그러려면 2.6절 data-testid가 정확해야 한다.
- 2장 규칙은 화면이 아니라 DB가 지킨다. 누가 publishable 키와 자기 로그인 토큰으로 Supabase REST(`/rest/v1/...`)에 직접 요청해도 결과가 앱에서 요청한 것과 같아야 한다.
- 시간 규칙은 모두 DB의 `now()`로 판정한다. 브라우저 시각과 Vercel 서버 시각은 판정에 쓰지 않는다.
- 보고서 증거(공고 3.3절 5번)를 모으는 일은 모든 구현 단계에 들어간다(10장).

### 우선순위(사용자가 정함)

1. 기본 기능 8가지가 배포 앱에서 동작하고 data-testid가 정확함
2. 2장 규칙 준수. 특히 시간 규칙과 순위표
3. 허점 막기. REST 직접 요청으로 남의 답안 읽기, 정답 미리 읽기, 역할과 점수 바꾸기, 두 번 응시하기를 DB가 막음
4. 보고서 증거를 단계마다 남김

### 목표가 아닌 것

- 응시 중 다른 기기로 검색하는 것은 막을 수 없다. 제한 시간, 순서 섞기, 화면 이탈 기록으로 기회만 줄인다(공고 1.2절).
- AI 초안의 품질은 채점하지 않는다(공고 2.5절 5번). 프롬프트는 간단히 둔다.
- 채점용 계정 말고 이메일 가입 화면은 만들지 않는다.
- 대회 삭제, 표시 이름 변경, 실시간 갱신은 만들지 않는다.

### 실패로 보는 것

- 화면에서는 막혔는데 REST 직접 요청으로는 되는 것
- 「막았다」고 적었지만 실제 요청과 응답 원문이 없는 것
- 채점 프로그램이 data-testid를 찾지 못해 멈추는 것

## 2. 제약

- Next.js(App Router, TypeScript)로 만들어 Vercel에 배포한다. 기본 브랜치는 `main`이다.
- DB와 로그인은 Supabase 프로젝트 shopping-list-ch8(서울 리전)를 쓴다. 이 프로젝트에는 장보기 앱(강의 8장)의 테이블과 로그인 사용자가 이미 있다.
  - 이 앱의 테이블과 함수는 모두 `qz_`로 시작하고, 보조 함수는 `qz_private` 스키마에 둔다.
  - Auth 설정(Site URL, 이메일 확인 여부)은 장보기 앱과 함께 쓰므로 바꾸지 않는다. Redirect URLs에 이 앱의 주소만 더한다.
  - 장보기 앱에 로그인한 적이 있는 사람도 이 앱에 로그인할 수 있다. 그 사람은 `qz_profiles` 행이 없으므로 역할 선택 화면으로 간다.
- 공고 2.7.3항의 테이블과 열 이름은 그대로 쓴다. 더한 테이블과 열은 `README.md`에 적는다(공고 4.2절 2번).
- 브라우저로 내려가도 되는 환경 변수는 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA`뿐이다. `SUPABASE_SECRET_KEY`, `OPENROUTER_API_KEY`는 서버 쪽 환경 변수에만 둔다.
- 일정: 12/11 밤부터 12/13까지 구현, 배포, 시험을 끝낸다. 12/14는 README와 보고서만 쓴다.
- 이 세션에는 Supabase MCP가 연결되어 있지 않다. 구현 단계 전에 연결해야 한다(DB 적용, 정책 확인, 보고서 3.3절 4번 캡처).

## 3. 접근 방식

| 방식 | 내용 | 장점 | 단점 |
|---|---|---|---|
| A. 테이블 쓰기 열고 RLS와 트리거로 막기 | 로그인한 사용자가 테이블에 직접 INSERT, UPDATE하고, 정책의 WITH CHECK 조건과 트리거로 검사함 | 강의 8장과 가장 비슷함 | 열 단위 규칙(점수, started_at, 제출 뒤 변경 금지)이 트리거마다 흩어져 하나만 빠져도 허점이 됨 |
| **B. 쓰기는 DB 함수로만, 읽기는 RLS로 (선택)** | 테이블 쓰기 권한을 모두 회수하고, 쓰기는 SECURITY DEFINER 함수로만 함. 읽기는 RLS와 읽기 함수로 제한함 | 규칙 하나가 DB의 한 곳에만 있고, 앱과 REST 직접 요청이 같은 검사를 지남. 시각 판정과 쓰기가 한 트랜잭션 안에서 일어남 | SQL이 늘어남. public 함수는 누구나 REST로 부를 수 있어 함수마다 호출한 사람을 확인해야 함 |
| C. 서버가 secret 키로 모든 일을 하고 DB는 잠그기 | RLS는 켜되 모든 권한을 막고, 규칙은 TypeScript 서버 코드가 검사함 | 디버깅이 쉬움 | 8장 방식을 함께 썼다고 보기 어려움. 서버 버그 하나로 secret 키 권한이 열림 |

사용자가 B를 골랐다. 강의 7장 방식(서버가 필요한 데이터만 보냄)과 8장 방식(Supabase 로그인과 RLS)을 함께 쓴다. `README.md`에는 「2가지 방식을 함께 씀」으로 적는다.

## 4. 전체 구조

```
브라우저 ──(쿠키의 세션)──> Next.js 서버(서버 컴포넌트, Server Action, Route Handler)
                                 │  사용자 토큰 + publishable 키
                                 ▼
                         Supabase PostgREST ──> qz_ 테이블(RLS) , qz_ 함수(SECURITY DEFINER)
                                 ▲
누구든(publishable 키 + 자기 토큰) ┘  같은 정책과 같은 함수를 지남
```

- 화면은 서버 컴포넌트가 그린다. 브라우저 코드는 Supabase 테이블을 직접 부르지 않는다. 브라우저에서 쓰는 Supabase 기능은 로그인(깃허브 OAuth 시작)뿐이다.
- 쓰기는 Server Action이 사용자 토큰으로 `qz_` 쓰기 함수를 `rpc()`로 부른다.
- 세션은 `@supabase/ssr`의 쿠키 방식으로 다룬다. 쿠키는 브라우저가 읽을 수 있으므로, 사용자가 자기 토큰을 꺼내 REST를 직접 부를 수 있다고 전제한다. 그래서 DB가 모든 규칙을 지켜야 한다.
- secret 키는 앱 실행 중에는 쓰지 않는다. 채점용 계정 5개를 만드는 일회성 스크립트(`scripts/seed-accounts.mjs`)에서만, 로컬 환경 변수로 읽는다.

## 5. DB

### 5.1 테이블

공고 2.7.3항의 열은 굵게 표시한다.

**qz_profiles**
- **user_id** uuid PK, `auth.users(id)` 참조
- **display_name** text, 1~30자
- **role** text, `setter` 또는 `player`, NOT NULL
- created_at timestamptz

역할을 고를 때 행이 생긴다. 행이 없으면 「역할을 아직 고르지 않음」이다.

**qz_contests**
- **id** uuid PK
- **setter_id** uuid, `qz_profiles(user_id)` 참조
- **title** text, 1~100자
- **starts_at**, **ends_at** timestamptz
- created_at timestamptz
- 제약: `ends_at - starts_at`이 6분 이상 24시간 이하

**qz_sources** (더함: 대회의 자료)
- contest_id uuid PK, `qz_contests(id)` 참조
- body text
- updated_at timestamptz

자료에는 근거 문장, 곧 답이 들어 있다. 그래서 대회 테이블과 나눠 출제자만 읽게 한다.

**qz_questions**
- **id** uuid PK
- **contest_id** uuid
- **body** text
- **choices** text[], 길이 4
- **correct_choice** smallint, 1~4
- **approved** boolean, 기본값 false
- 더한 열: criterion(판단 기준), evidence(근거 문장), evidence_source(근거의 출처) text, 기본값 `''`
- 더한 열: origin text(`manual` 또는 `ai`), created_at timestamptz

**qz_attempts**
- **id** uuid PK
- **contest_id**, **player_id** uuid
- **started_at** timestamptz, 기본값 `now()`
- **submitted_at** timestamptz, NULL이면 제출하지 않음
- **score** int, 제출 전에는 NULL
- 더한 열: is_late boolean, leave_count int(기본값 0)
- 제약: UNIQUE(contest_id, player_id)

**qz_attempt_items** (더함: 응시마다 정해진 섞인 순서)
- attempt_id uuid, position smallint
- question_id uuid
- choice_order smallint[], 예: `{3,1,4,2}`
- PK(attempt_id, position)

**qz_responses**
- **attempt_id**, **question_id** uuid
- **choice** smallint, 1~4, 섞기 전 번호
- PK(attempt_id, question_id)

### 5.2 권한과 RLS

Supabase는 새 테이블에 anon과 authenticated 권한을 기본으로 주고, 새 함수에는 PUBLIC 실행 권한을 기본으로 준다. 그래서 아래처럼 명시적으로 회수하고 다시 준다.

```
모든 qz_ 테이블: ENABLE ROW LEVEL SECURITY
REVOKE ALL ON 모든 qz_ 테이블 FROM anon, authenticated
REVOKE ALL ON SCHEMA qz_private FROM anon, authenticated
```

| 테이블 | anon | authenticated SELECT 정책 | 쓰기 |
|---|---|---|---|
| qz_contests | SELECT 모든 행 | 모든 행 | 없음(함수만) |
| qz_profiles | 없음 | 본인 행만(`user_id = auth.uid()`) | 없음 |
| qz_sources | 없음 | 그 대회의 출제자만 | 없음 |
| qz_questions | 없음 | 그 대회의 출제자만 | 없음 |
| qz_attempts | 없음 | 본인 응시, 또는 그 대회의 출제자 | 없음 |
| qz_attempt_items | 없음 | 본인 응시의 항목만 | 없음 |
| qz_responses | 없음 | 본인 응시의 답안만 | 없음 |

- 문항 본문, 선택지, 정답은 그 대회의 출제자 말고는 테이블에서 읽을 수 없다. 응시자는 문항을 읽기 함수(5.4절)로만 받는다. 그러므로 `correct_choice`를 열 단위로 따로 막지 않아도 된다.
- 다른 응시자의 `qz_attempts`와 `qz_responses`는 정답 공개 뒤에도 읽을 수 없다. 정책에 시각 조건이 없다.
- 그 대회의 출제자는 응시 목록을 보려고 `qz_attempts`를 읽을 수 있다. 하지만 `qz_responses`는 읽을 수 없다.
- 정책 안에서 다른 테이블을 확인할 때(예: 그 대회의 출제자인지)는 `qz_private`의 SECURITY DEFINER 보조 함수를 써서 RLS가 서로 맞물려 무한히 도는 일을 피한다.

### 5.3 쓰기 함수

공통 규칙:
- `public` 스키마에 둔다(PostgREST가 `rpc`로 부를 수 있게).
- `SECURITY DEFINER`, `SET search_path = ''`로 만들고, 함수 안의 이름은 모두 스키마를 붙여 쓴다.
- `REVOKE EXECUTE ... FROM PUBLIC, anon` 하고, `GRANT EXECUTE ... TO authenticated` 한다.
- 맨 앞에서 `auth.uid()`가 NULL이면 막는다. 역할과 소유자를 확인한 뒤에 쓴다.
- 막을 때는 `RAISE EXCEPTION 'QZ_BLOCKED:<한국어 까닭>'`을 쓴다. 서버는 이것을 `result`에 「막힘: <까닭>」으로 보인다.

| 함수 | 하는 일과 검사 |
|---|---|
| `qz_choose_role(display_name, role)` | 본인 프로필 행이 없을 때만 넣음. 이미 있으면 막힘. 표시 이름은 앞뒤 공백을 지운 1~30자이고 `@`를 담을 수 없음(순위표에 이메일이 나오지 않게, PRD F2-8) |
| `qz_create_contest(title, starts_at, ends_at)` | 역할이 setter. `starts_at >= date_trunc('minute', now())`. 길이 6분~24시간 |
| `qz_update_contest(id, title, starts_at, ends_at)` | 소유자. 기존 `now() < starts_at`. 새 값도 위 조건 |
| `qz_save_source(contest_id, body)` | 소유자. `now() >= starts_at`이면 자료를 바꾸는 요청 자체를 막음(`QZ_BLOCKED`, 화면에는 `result`에 「막힘」). 시작 시각이 지나면 승인 취소도 금지이기 때문임(공고 2.2절 3번). 시작 전에만 upsert하고, 같은 트랜잭션에서 근거 문장이 새 자료에 없게 된 승인 문항의 승인을 취소하고 그 개수를 돌려줌. 길이 상한 20,000자 |
| `qz_save_question(contest_id, id 또는 NULL, body, choices, correct_choice, criterion, evidence, evidence_source, origin)` | 소유자. `now() < starts_at`. 본문과 선택지 4개는 비어 있지 않음. 정답 1~4. 수정하면 `approved = false`로 되돌림 |
| `qz_delete_question(id)` | 소유자. `now() < starts_at` |
| `qz_approve_question(id)` | 소유자. `now() < starts_at`. 아래 승인 조건 4가지 |
| `qz_start_attempt(contest_id)` | 역할이 player. 그 대회의 출제자가 아님. `starts_at <= now() < ends_at`. 승인한 문항이 5~20개. 그 대회에 응시한 적 없음(UNIQUE 제약이 한 번 더 막음). 응시 행과 섞인 순서(`qz_attempt_items`)를 만듦 |
| `qz_submit(attempt_id, answers jsonb)` | 본인 응시. `submitted_at IS NULL`. `submitted_at = now()`. `is_late = now() > started_at + interval '5 minutes'`. 점수는 지각이면 0, 아니면 맞힌 수. 그 응시에 속한 문항의 답만 받고, 선택은 1~4만, 같은 문항은 한 번만 받음(어기면 전체를 막음). 답하지 않은 문항은 틀린 것으로 셈 |
| `qz_record_leave(attempt_id)` | 본인 응시. 제출 전. `leave_count + 1` 하고 새 값을 돌려줌 |

승인 조건(공고 2.5절 3번). `qz_private`의 보조 함수로 검사한다.
1. 본문이나 선택지에 「가장」, 「최초」, 「최고」, 「제일」, 「최대」, 「최소」가 들어 있으면 criterion이 비어 있지 않아야 한다.
2. evidence가 비어 있지 않고, 그 대회 자료(`qz_sources.body`)에 들어 있어야 한다. 비교는 양쪽 모두 `normalize(..., NFC)` 하고, 연속한 공백(줄바꿈, 탭 포함)을 공백 1개로 바꾸고 앞뒤 공백을 지운 뒤 부분 문자열로 한다. 대소문자, 따옴표, 구두점은 바꾸지 않는다(PRD D3).
3. evidence_source가 공백뿐이 아니어야 한다.
4. 선택지 4개는 앞뒤 공백을 지우고 연속 공백을 1개로 바꾸고 대소문자를 무시했을 때 서로 달라야 하고, 비어 있지 않아야 한다(PRD D5).

막을 때는 어긴 조건을 「막힘: 근거 문장이 자료에 없습니다.」처럼 알린다.

### 5.4 읽기 함수

모두 `SECURITY DEFINER`, `SET search_path = ''`로 만든다. 정답 공개 시각은 `ends_at + interval '5 minutes'`이다.

| 함수 | 실행 권한 | 돌려주는 것 |
|---|---|---|
| `qz_contest_summary(contest_id)` | anon, authenticated | 제목, 시작과 종료 시각, 승인한 문항 수, DB 현재 시각, 내 응시 상태(없음, 진행 중, 제출함, 로그인했을 때만) |
| `qz_attempt_questions(attempt_id)` | authenticated | 본인 응시일 때만, position 순서로 문항 id, 본문, 섞인 선택지(`[{no: 섞기 전 번호, text}]`), 그리고 started_at, 마감 시각(started_at + 5분), 제출 여부, leave_count, DB 현재 시각. 정답은 없음 |
| `qz_my_result(contest_id)` | authenticated | 본인 응시만. 점수, 지각 여부, 걸린 시간(초, 버림), 문항마다 본문과 내 선택. 정답은 `now() >= ends_at + 5분`일 때만 |
| `qz_leaderboard(contest_id)` | anon, authenticated | 제출했고 지각이 아닌 응시만. rank, display_name, score, elapsed. 이메일과 user_id는 없음 |
| `qz_attempt_list(contest_id)` | authenticated | 그 대회의 출제자만. 응시마다 display_name, started_at, submitted_at, score, is_late, leave_count |

- 순위는 `rank() OVER (ORDER BY score DESC, elapsed ASC)`로 매긴다. 이렇게 하면 1, 1, 3처럼 나온다. elapsed는 `floor(extract(epoch FROM submitted_at - started_at))::int`이다.
- 응시자가 받는 선택지에는 섞기 전 번호(`no`)가 붙는다. 이 번호만으로는 정답을 알 수 없다. 제출할 때는 이 번호를 보낸다.
- 섞기: 응시를 시작할 때 승인한 문항을 `ORDER BY random()`으로 섞고, 문항마다 선택지 순서도 섞어 `qz_attempt_items`에 저장한다. 다시 들어와도 같은 순서가 나온다.

### 5.5 DB 정의 파일

- 바꿀 때마다 `db/migrations/NNN_이름.sql`로 저장하고 Supabase MCP로 적용한다.
- 마감 판의 `db/schema.sql`은 Supabase MCP로 현재 테이블, 제약, 정책, 함수를 내보내 만든다(공고 2.7.2항).

## 6. 시각

- 대회 시각 칸은 `datetime-local`이다. 서버는 받은 값(`2026-12-15T09:00`)에 `:00+09:00`을 붙여 한국 시각으로 해석한 뒤 DB 함수에 넘긴다. 이미 오프셋이 붙은 값(`2026-12-15T09:00:00+09:00`)은 그대로 쓴다(공고 2.6.10항).
- 화면의 시각은 `Asia/Seoul`로 보인다.
- 「시작 시각은 지금 이후」는 `starts_at >= date_trunc('minute', now())`로 판정한다. `datetime-local`은 분까지만 넣으므로, 지금 이 분을 넣은 값도 받는다.
- 응시 화면의 남은 시간 표시는 DB가 돌려준 현재 시각과 마감 시각으로 계산한다. 표시용일 뿐 판정은 `qz_submit`이 한다.
- 지각 경계(PRD D11): `submitted_at > started_at + interval '5 minutes'`이면 지각이다. 비교는 마이크로초까지 한다. 그래서 300.4초에 내면 화면의 걸린 시간은 300초(버림)여도 지각이다. 지각은 순위표에 나오지 않으므로 순위표에서 걸린 시간 300초와 지각이 함께 보이는 일은 없다.

## 7. 화면

PRD 6절, 7절(data-testid 배치표), 12절 D14, D17, D18을 따른다.

- 모든 화면 아래쪽에 `build-sha`(`NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA` 앞 7자리, 없으면 `local`)와 `submitter`(「1947 송민서」)를 나란히 둔다.
- 로그인했으면 위쪽에 표시 이름과 `logout`이 있다. 어느 화면에서든 첫 화면으로 가는 링크가 있다.
- 화면마다 `result`는 1개만 두고 마지막 동작의 결과를 보인다. 동작을 시작하면 이전 결과를 지운다. 「제출」, 「지각」, 「막힘」, 「실패」가 아닌 결과는 이 네 낱말로 시작하지 않는다(예: 「저장함」, 「승인함」).
- 금지 동작은 기본으로 「누르면 `result`에 막힘」으로 보인다. 역할상 해당이 없는 사람에게는 단추를 숨긴다. `disabled`는 쓰지 않는다.
- 표지는 공고 2.6.11항 목록에 있는 이름만 붙인다. 한 화면에 한 번만 있어야 하는 표지(양식 칸, `result`, `submit-answers`, `my-answers` 등)는 중복하지 않는다.

| 경로 | 보는 사람 | 내용과 data-testid |
|---|---|---|
| `/` | 모두 | 대회 목록 전부(만든 순서의 최신이 위, 쪽 나누기 없음, 상태를 시작 전, 진행 중, 끝남으로 글로 보임). 대회마다 `contest-link`. 로그인하지 않았으면 로그인 칸(`login-email`, `login-password`, `login-submit`, `login-github`). 출제자면 대회 개최 칸(`contest-title`, `contest-starts`, `contest-ends`, `contest-save`). `result` |
| `/login` | 외부인 | 첫 화면과 같은 로그인 칸, `result` |
| `/auth/callback` | - | OAuth 코드 교환 뒤 프로필이 없으면 `/onboarding`, 있으면 `/` |
| `/onboarding` | 역할 없는 로그인 사용자 | 표시 이름(깃허브 이름으로 미리 채움, 이메일은 쓰지 않음), 역할 고르기, 「한 번 고르면 바꿀 수 없습니다.」 안내 |
| `/contests/[id]` | 모두 | 아래 구역을 보는 사람에 따라 보임 |

대회를 저장하면 그 대회 화면으로 간다. `contest-new`, `leaderboard-link`, `my-answers-link`는 두지 않는다. 개최 칸, 순위표, 내 답안이 이미 그 화면에 있기 때문이다(공고 2.6.3항, 2.6.7항, 2.6.8항의 「화면에 없으면」).

대회 화면(`/contests/[id]`)의 구역:

- **모두**: 제목, 시작 시각, 종료 시각, 정답 공개 시각(종료 + 5분), 상태, 순위표(`leaderboard-row`마다 `rank`, `name`, `score`, `elapsed`, 숫자만), `result`
- **그 대회의 출제자, 시작 전**
  - 대회 고치기 칸(표지 없음)
  - `source-text`, `source-save`, `ai-draft`
  - 문항 넣기 양식 1개: `question-body`, `question-choice-1`~`4`, `question-correct`(값 1~4의 select), `question-criterion`, `question-evidence`, `question-evidence-source`, `question-save`. 저장하면 양식을 비운다(`source-text`는 남김). `question-save`를 누를 때 `source-text`에 값이 있으면 자료도 함께 저장한다
  - 초안 카드: 카드마다 그 초안의 본문을 글자로 보이고, 선택지, 기준, 근거, 출처와 `question-approve`를 둔다. 다른 초안의 본문은 넣지 않는다. 「고치기」 단추(표지 없음)를 누르면 위쪽 양식 1개에 불러와 고친다
  - 승인한 문항 카드: `question-approve`도 승인 취소 단추도 없다. 「고치기」로 고치면 초안으로 돌아간다
  - 응시 목록: 응시마다 표시 이름, 시작 시각, 제출 시각, 점수, 지각 여부, `leave-count`(숫자만)
- **그 대회의 출제자, 시작 뒤**: 입력 칸과 단추를 모두 감추고, 문항을 읽기 전용으로 보이고, 응시 목록을 보인다
- **응시자, 응시한 적 없음**: 응시할 수 있으면 `start-attempt`. 응시할 수 없으면 까닭(시작 전, 끝남, 승인 문항 수)을 글로 보인다
- **응시자, 진행 중인 응시가 있음**: 대회 화면에 들어오면 곧바로 응시 구역을 보인다(별도 주소, 이어 풀기 단추 없음, PRD D14). `start-attempt`는 없다
  - `attempt-question`을 보이는 순서대로 전부 한 화면에. 각 요소 안에 `answer-choice` 4개(라디오, 선택지 글자만)
  - 남은 시간, 화면 이탈 안내, `submit-answers`
- **응시자, 제출함**: `my-answers` 안에 `my-score`(숫자만, 총 문항 수는 요소 밖), 문항마다 `my-answer-row`(그 안에 `my-choice`, 공개 뒤에만 `correct-choice`, 둘 다 선택지 글자)
- **외부인, 역할 없는 사용자, 다른 출제자**: 「모두」 구역만

응시 구역 세부:
- 제출 전이면 언제 들어와도(제한 시간이 지난 뒤에도) 문항과 선택지를 보이고 제출할 수 있다. 제한 시간이 지났으면 「제한 시간이 지났습니다. 지금 내면 지각으로 0점 처리됩니다.」를 보인다.
- 고른 답은 `localStorage`(키: 응시 id)에 두어, 새로 고쳐도 남게 한다. 일부만 골라도 제출할 수 있고, 고르지 않은 문항은 틀린 것으로 센다.
- 제출 결과: 제한 시간 안이면 「제출: 3점」, 지각이면 「지각: 0점으로 기록되었습니다.」를 `result`에 보이고, 화면을 다시 불러 「제출함」 구역을 보인다.
- 화면 이탈: `visibilitychange`(hidden)와 `blur`가 한 번 떠날 때 둘 다 오더라도 1번만 센다. 다시 돌아올 때(visible, focus) 다음 이탈을 셀 준비를 한다. 셀 때마다 `qz_record_leave`를 부르고, 「응시 화면을 N번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」를 보인다. 이 안내에는 `leave-count` 표지를 붙이지 않는다.

내 답안 구역: 정답 공개 시각 전에는 `my-answer-row` 안에 「정답」, 「오답」, 「맞음」, 「틀림」, ✓ 같은 글을 두지 않는다. 열 이름도 「내가 고른 답」으로 하고, 안내 문구는 행 바깥에 쓴다.

## 8. 로그인과 역할

- 이메일 로그인: Server Action에서 `signInWithPassword`를 부른다. 실패하면 「막힘: 이메일이나 비밀번호가 맞지 않습니다.」를 보인다.
- 깃허브 로그인: `signInWithOAuth({ provider: 'github', redirectTo: <배포 주소>/auth/callback })`. 배포 주소는 요청의 origin으로 정한다. `next` 같은 되돌아갈 주소는 `/`로 시작하는 상대 경로만 받는다.
- 깃허브 OAuth 앱은 장보기 앱에서 쓰던 것을 그대로 쓴다(콜백은 Supabase 주소이므로). Supabase Redirect URLs에 `https://<배포 주소>/**`와 `http://localhost:3000/**`을 더한다.
- 프로필이 없는 로그인 사용자는 `/onboarding` 말고 다른 쓰기 화면에 들어가면 `/onboarding`으로 보낸다. 서버만이 아니라 DB 함수도 역할이 없으면 막는다.
- 채점용 계정 5개: `scripts/seed-accounts.mjs`가 로컬 환경 변수(`SUPABASE_SECRET_KEY`, 계정별 비밀번호)를 읽어 `auth.admin.createUser({ email_confirm: true })`로 만들고 `qz_profiles`에 역할과 표시 이름을 넣는다. 비밀번호는 코드와 문서에 쓰지 않는다.

## 9. AI 문항 초안

- `ai-draft`를 누르면 Server Action이 먼저 `source-text`의 값을 `qz_save_source`로 저장한다. 그다음 OpenRouter `chat/completions`를 서버에서 부른다. 키는 `OPENROUTER_API_KEY`, 모델은 `OPENROUTER_MODEL`(무료 모델 id)에서 읽는다.
- 한 번에 초안을 최대 3개, JSON으로 달라고 한다(본문, 선택지 4개, 정답 번호, 판단 기준, 자료에서 그대로 따온 근거 문장). 근거의 출처는 AI가 알 수 없으므로 비워 두고, 출제자가 「고치기」로 채워야 승인된다(PRD D8). 받은 것은 `qz_save_question(origin = 'ai')`로 초안으로 넣는다. 승인 조건은 손으로 넣은 것과 똑같이 적용한다.
- 초안을 넣기 전에 응답 전체를 검사해, 실패하면 하나도 넣지 않는다(일부만 생기지 않음).
- 로그인하지 않았거나, 그 대회의 출제자가 아니거나, 시작 시각이 지났으면 OpenRouter를 부르기 전에 막는다.
- 다음은 모두 실패로 본다: 키 없음, 네트워크 오류, 2xx가 아닌 응답, 20초 시간 초과, JSON 해석 실패, 쓸 만한 초안 0개. 실패하면 `result`에 「실패: AI 초안을 만들지 못했습니다. 아래 칸에 문항을 직접 입력해 주세요.」를 보이고 `question-body`로 포커스를 옮긴다.
- 자료가 비어 있으면 AI를 부르지 않고 「실패: 자료가 비어 있습니다. ...」를 보인다.
- Route의 `maxDuration`은 Vercel 요금제 한도 안에서 30초 정도로 둔다.

## 10. 보고서 증거를 남기는 방식(모든 단계 공통)

- 코드나 정책을 고치기 전에 지금 상태를 커밋한다(CLAUDE.md 5장, 공고 1.2절).
- 증거 대장은 `docs/EVIDENCE.md`에 쌓는다(PRD D31). 사례마다 커밋 번호, 시각(한국 시각), 세션 이름, 원문 파일 경로, 캡처 파일 이름을 적는다. 캡처 파일은 `tests/evidence/captures/`에 둔다.
- 시험 결과의 원문은 `tests/evidence/YYYYMMDD-HHMM-<주제>.md`에 남긴다. 같은 터미널의 `git log -1 --oneline` 출력, 실행한 명령, 고치지 않은 출력 원문을 담는다. `tests/`는 공고 3.2절 1번에서 문서로 보는 폴더다.
- REST 직접 요청 시험은 `tests/attacks/`에 스크립트로 둔다. 키와 토큰은 환경 변수로 읽고 출력하지 않는다.
- **원문을 저장할 때 비밀 값 가리기.** 저장소는 마감 뒤에 공개되므로 `tests/evidence/`와 `docs/EVIDENCE.md`에 저장하는 원문에는 아래 값이 들어가면 안 된다.
  - 가릴 것: 로그인 토큰(`access_token`, `refresh_token`, `Authorization: Bearer ...`의 JWT), 쿠키(`Cookie`, `Set-Cookie`, `sb-...-auth-token`), 비밀번호, OpenRouter 키, Supabase secret 키
  - 가리는 방법: 값만 `[가림]`으로 바꾸고 이름은 남긴다(예: `Authorization: Bearer [가림]`, `"access_token":"[가림]"`). 명령, 상태 코드, 나머지 응답은 고치지 않는다. publishable 키와 프로젝트 주소는 제출물에 내는 공개 값이므로 가리지 않아도 된다.
  - 시험 스크립트는 처음부터 이 값을 출력하지 않게 쓴다. 출력 원문을 파일로 저장할 때도 가리기 스크립트(`tests/redact.mjs`)를 거쳐 저장한다. 이 스크립트는 위 이름들과 JWT 모양(`eyJ...`으로 시작하는 점 2개짜리 문자열), `sk-or-` 같은 키 접두사를 찾아 바꾼다.
  - 커밋하기 전에 `tests/`와 `docs/EVIDENCE.md`에서 `eyJ`, `sk-or-`, `sb_secret_`, `refresh_token":"`, `password` 값을 검색해 0건인지 확인한다. 검색 명령과 출력도 남긴다.
  - 가린 것은 증거를 고친 것으로 보지 않도록, 가린 파일 머리에 「비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임」이라고 적는다.
  - 화면 캡처에도 토큰, 쿠키, 비밀번호 칸의 값이 보이지 않게 찍는다(개발자 도구의 Cookie, Authorization 헤더를 펼친 채 찍지 않음).
- 배포 앱 시험은 Playwright MCP로 하고, 캡처에 화면 아래 `build-sha`가 보이게 한다.
- 클로드나 에이전트가 「막았다」, 「통과했다」고 하면 요청과 응답 원문으로 다시 확인한 뒤에 받아들인다.

## 11. 오류 형식

- DB 함수: `QZ_BLOCKED:<까닭>`이면 「막힘: <까닭>」으로 보인다. 그 밖의 DB 오류는 「막힘: 처리하지 못했습니다.」로 보이고 서버 로그에만 원문을 남긴다.
- 로그인하지 않았는데 출제자나 응시자 화면에 들어오면 `/login`으로 보낸다.

## 12. 내가 정한 것(공고에 없어 정함)

| 항목 | 정한 것 | 까닭 |
|---|---|---|
| 시작 시각의 하한 | 지금 이 분의 시작부터 받음 | `datetime-local`이 분까지만 넣어서 |
| 최상급 표현 검사 범위 | 본문과 선택지 | 선택지에 든 최상급도 판단 기준이 필요해서 |
| 근거 문장 비교 | NFC 정규화, 연속한 공백을 1개로 바꾼 뒤 부분 문자열로 비교 | 붙여 넣을 때 줄바꿈이 바뀌어도 「그대로」를 인정하되, 글자가 바뀐 것은 인정하지 않으려고(PRD D3) |
| 승인한 문항을 고치면 | 승인을 취소함 | 승인 뒤 바꾼 내용이 검사를 피하지 못하게 |
| 승인한 뒤 자료를 바꾸면 | 시작 전: 근거 문장이 새 자료에 없게 된 승인 문항만 승인을 취소하고, `result`에 그 개수를 알림. 시작 뒤: 자료를 바꾸는 요청 자체를 DB 함수가 막고 `result`에 「막힘」 | 「근거가 자료에 없는 승인 문항」이 생기지 않게. 시작 뒤에는 승인 취소도 금지(공고 2.2절 3번) |
| 응시 화면의 위치 | 대회 화면 안. 진행 중인 응시가 있으면 들어오자마자 문항을 보임 | 공고 2.2절 4번. 채점 프로그램이 어느 경로로 다시 들어와도 문항을 찾게(PRD D14) |
| 지각 경계 | 5분을 마이크로초까지 비교해 넘으면 지각 | 「제한 시간이 지난 뒤」를 글자 그대로 따름 |
| 승인 취소 단추 | 두지 않음. 시작 전에는 「고치기」로 고치면 초안으로 돌아감 | 표지 목록에 없는 이름을 만들지 않고 일정을 줄임(PRD D6) |
| 자료 저장 위치 | 따로 `qz_sources` 테이블 | 자료에 답이 들어 있어 출제자만 읽게 |
| 응시 중 고른 답 | 제출 때 한꺼번에 저장하고, 그 전에는 브라우저에만 둠. 일부만 답해도 제출됨 | 제출한 답안만 DB에 남겨 규칙을 단순하게(PRD D16) |
| 순위표 공개 시점 | 언제나(진행 중에도) | 공고가 제한하지 않음. 지각과 미제출은 빠짐 |
| 출제자의 응시자 답안 열람 | 못 봄 | 공고가 요구하지 않음. 응시 목록만 봄 |
| AI 초안 개수 | 누를 때마다 최대 3개, 근거의 출처는 비워 둠 | 채점은 1회만 누르므로 적어도 1개는 남게. AI는 자료의 출처를 모름(PRD D8) |
| 역할 없는 사용자 | 목록, 대회, 순위표는 외부인처럼 봄. 쓰기는 막음 | 역할을 고르기 전에는 할 일이 없어서 |

## 13. 만드는 사람에게 맡기는 것

- Next.js와 `@supabase/ssr`의 버전과 정확한 API는 구현할 때의 최신 문서를 확인해 정한다(예: Next.js 16의 `middleware` 이름 변경). 이 문서를 쓰는 동안에는 Context7을 쓸 수 없어 확인하지 않았다.
- 스타일 방식(CSS 모듈 또는 Tailwind), 컴포넌트를 나누는 방식.
- OpenRouter 무료 모델 id와 프롬프트 문구.
- `qz_private` 보조 함수의 이름과 나누는 방식.
