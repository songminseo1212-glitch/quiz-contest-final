<!-- 2026-12-13 20:57 KST -->

# 공정한 온라인 퀴즈 대회

출제자가 퀴즈 대회를 열고, 응시자가 제한 시간 안에 문항을 풀고, 앱이 순위표를 보여 주는 웹 앱입니다. Next.js로 만들어 Vercel에 배포했고, 로그인과 DB는 Supabase를 씁니다.

## 앱 주소

https://quiz-contest-final-eight.vercel.app

화면 아래에 배포한 커밋 번호 앞 7자리가 보입니다.

## 쓰는 법

로그인 칸에서 이메일과 비밀번호로 로그인하거나, 「깃허브로 로그인」 단추로 깃허브 계정으로 로그인합니다. 처음 로그인하면 「역할 고르기」 화면이 나오고, 출제자나 응시자 가운데 하나를 고릅니다. 한 번 고르면 바꿀 수 없습니다.

### 출제자

1. 첫 화면의 「대회 열기」에 제목, 시작 시각, 종료 시각(한국 시각)을 넣고 「대회 저장」을 누릅니다. 대회 길이는 6분 이상 24시간 이하입니다.
2. 대회 화면의 「자료」에 근거가 될 글을 붙여 넣고 「자료 저장」을 누른 뒤, 「문항 넣기」 양식을 채우고 「문항 저장」을 누르거나 「AI로 초안 만들기」를 누릅니다. 문항을 넣으면 「초안」에 쌓입니다.
3. 초안마다 「승인」을 누릅니다. 근거 문장이 자료에 그대로 있어야 승인됩니다. 승인한 문항이 5개에서 20개여야 응시할 수 있고, 대회가 시작하면 대회와 문항을 고칠 수 없습니다. 시작한 뒤에는 「응시 목록」에서 응시자별 점수와 벗어난 횟수를 봅니다.

### 응시자

1. 첫 화면의 대회 목록에서 진행 중인 대회를 눌러 대회 화면으로 갑니다.
2. 「응시 시작」을 누르면 제한 시간 5분이 바로 시작합니다. 문항마다 선택지를 고르고 「답안 내기」를 누릅니다.
3. 5분이 지난 뒤에 내면 지각으로 0점이 되고 순위표에 들어가지 않습니다. 정답은 대회가 끝나고 5분 뒤에 공개됩니다. 자기 답안과 점수는 본인만 볼 수 있습니다.

### 로그인하지 않은 사람

1. 첫 화면에서 대회 목록을 봅니다.
2. 대회 화면에서 제목, 시작과 종료 시각, 순위표를 봅니다.
3. 문항, 정답, 응시 목록은 보이지 않습니다.

## 접근 제한 방식

**2가지 방식을 함께 씁니다**(강의 7장 방식과 강의 8장 방식).

- 강의 7장 방식: 서버 코드(Server Component와 Server Action)가 로그인한 사용자의 세션으로 DB를 부르고, 화면에 필요한 값만 받아 브라우저로 보냅니다(`lib/supabase/server.ts`, `app/actions/`, `app/contests/[id]/page.tsx`). 브라우저에는 공개용(publishable) 키만 있고, secret 키는 앱 코드에 쓰지 않습니다.
- 강의 8장 방식: Supabase 로그인과 RLS입니다. 모든 `qz_` 테이블에 RLS를 켜고 읽기 정책만 두었습니다. 브라우저와 앱이 쓰는 anon, authenticated 역할에는 테이블 읽기(select)만 주고, 쓰기는 모두 `SECURITY DEFINER` DB 함수로만 합니다. 함수가 호출한 사람과 시각을 DB 안에서 확인합니다(`db/schema.sql`).

## DB 구조

공고 2.7.3항 목록의 테이블 5개와 열 23개는 이름 그대로 두었고, 옮기거나 지운 것은 없습니다(`qz_profiles.role`도 그대로 `qz_profiles`에 있습니다). 아래는 더한 것입니다. 전체 정의는 `db/schema.sql`에 있습니다.

| 테이블 | 더한 열 |
|---|---|
| `qz_profiles` | `created_at` |
| `qz_contests` | `created_at` |
| `qz_questions` | `criterion`(판단 기준), `evidence`(근거 문장), `evidence_source`(근거의 출처), `origin`(직접 입력 또는 AI 초안), `created_at` |
| `qz_attempts` | `is_late`(지각 여부), `leave_count`(응시 중 화면을 벗어난 횟수) |
| `qz_responses` | 없음 |

더한 테이블입니다.

| 테이블 | 열 | 쓰임 |
|---|---|---|
| `qz_sources` | `contest_id`, `body`, `updated_at` | 대회마다 하나인 근거 자료. 근거 문장이 곧 답이라 대회 테이블과 나눠, 그 대회의 출제자만 읽게 했습니다. |
| `qz_attempt_items` | `attempt_id`, `position`, `question_id`, `choice_order` | 응시마다 정해진 문항 순서와 선택지 순서. `qz_questions.correct_choice`와 `qz_responses.choice`는 섞기 전 순서의 번호를 그대로 씁니다. |

## 문서 경로

단계별 문서는 모두 기본 경로에 있습니다.

| 문서 | 경로 |
|---|---|
| PRD | `docs/PRD.md` |
| 설계 | `docs/DESIGN.md` |
| 구현 계획 | `docs/PLAN.md` |
| 시험 계획 | `docs/TEST-PLAN.md` |
| 커스텀 명령어 | `.claude/commands/verify-change.md`, `.claude/skills/quiz-rule-check/SKILL.md` |
| 서브에이전트 | `.claude/agents/` |

그 밖에 `CLAUDE.md`(클로드 작업 규칙), `docs/EVIDENCE.md`(클로드의 보고를 확인한 기록), `docs/QUESTIONS.md`, `tests/evidence/`(확인 명령과 출력 원문)이 있습니다. `docs/기말 과제 공고 261204.md`가 요구사항 원본입니다.
