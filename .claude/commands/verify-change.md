---
description: 코드를 고친 뒤 npm run lint, npx tsc --noEmit, npx vitest run tests/unit을 돌려 통과, 실패, 실행하지 않음을 표로 요약한다. 인자 db가 있을 때만 tests/db도 돌린다(마감 12/14 23:59 이후에는 거부). 코드는 고치지 않고 보고만 한다.
argument-hint: "[db]"
allowed-tools: Bash(npm run lint), Bash(npx tsc --noEmit), Bash(npx vitest run tests/unit), Bash(npx vitest run tests/db), Bash(git log -1 --oneline), Bash(git status --short), Read
---
<!-- 2026-12-13 21:03 KST -->

# verify-change: 고친 뒤 점검 3종

## 가장 중요한 규칙: 고치지 않고 보고만 한다

- 파일을 **절대 고치지 않는다.** Edit, Write, NotebookEdit을 쓰지 않는다.
- `eslint --fix`, `prettier --write`, `git commit`, `git checkout`, `npm install` 같은 파일이나 이력을 바꾸는 명령도 실행하지 않는다.
- lint, tsc, vitest가 실패해도 앱 코드(`app/`, `lib/`, `components/`, `package.json` 등)와 시험 코드를 고치지 않는다. 실패한 사실과 출력 원문만 보고한다. 고치는 일은 사용자가 따로 시킬 때 한다.
- `.env` 파일은 열거나 출력하지 않는다.

## 인자

- `$ARGUMENTS`가 비어 있으면 아래 1~3번만 돌린다.
- `$ARGUMENTS`가 `db`이면 4번도 돌린다. 그 밖의 값이면 무엇이 잘못됐는지 한 줄로 알리고 아무것도 돌리지 않는다.

## 순서

0. **판 기록.** `git log -1 --oneline`과 `git status --short`를 실행해 출력 원문을 맨 위에 붙인다. 커밋하지 않은 변경이 있으면 그 사실을 적는다.
1. **lint.** `npm run lint`를 실행한다.
2. **타입 검사.** `npx tsc --noEmit`을 실행한다.
3. **단위 시험.** `npx vitest run tests/unit`을 실행한다.
4. **DB 시험(인자 `db`일 때만).**
   - 먼저 한국 시각을 PowerShell로 구한다: `[System.TimeZoneInfo]::ConvertTimeBySystemTimeZoneId([DateTime]::UtcNow, 'Korea Standard Time').ToString('yyyy-MM-dd HH:mm')`
   - 그 시각이 `2026-12-14 23:59`보다 늦으면 **거부한다.** `npx vitest run tests/db`를 실행하지 않고 「마감(12/14 23:59) 뒤에는 실제 DB에 시험 데이터를 쓰지 않는다」고 적은 뒤, 표의 DB 시험 줄을 「실행하지 않음(마감 뒤 거부)」으로 쓴다.
   - 마감 전이면 `npx vitest run tests/db`를 실행한다. 이 시험은 배포 앱과 같은 실제 Supabase 프로젝트에 시험 데이터를 쓰므로(첫 화면 목록에 섞임), 실행 전에 그 사실을 한 줄로 알린다.
   - 인자가 `db`가 아니면 이 단계는 돌리지 않고 표에 「실행하지 않음(인자 db 없음)」으로 쓴다.

세 명령(1~3)은 서로 기다릴 필요가 없다. 하나가 실패해도 나머지를 계속 돌린다. 각 명령은 끝난 뒤 종료 코드를 함께 확인한다(예: 명령 뒤에 `; echo "종료 코드=$?"`).

## 보고 형식: 출력 원문을 먼저, 요약은 뒤에

1. **출력 원문.** 명령마다 소제목(명령 이름), 실행한 명령줄, 종료 코드, 출력 원문을 코드 블록으로 먼저 보인다.
   - 출력이 100줄을 넘으면 마지막 60줄만 보이고 「앞 N줄 생략」이라고 적는다. 어디까지 줄였는지 숨기지 않는다.
   - 출력에 키, 토큰, 비밀번호처럼 보이는 긴 문자열이 있으면 그 부분만 `[가림]`으로 바꿔 보이고, 가렸다는 사실을 적는다.
2. **요약 표.** 원문을 다 보인 뒤에 아래 표를 쓴다.

   | 점검 | 명령 | 결과 | 근거 |
   |---|---|---|---|
   | lint | `npm run lint` | 통과 / 실패 / 실행하지 않음 | 종료 코드와 핵심 한 줄(오류 개수나 시험 개수) |
   | 타입 | `npx tsc --noEmit` | 통과 / 실패 / 실행하지 않음 | 같음 |
   | 단위 시험 | `npx vitest run tests/unit` | 통과 / 실패 / 실행하지 않음 | 통과 개수와 실패 개수 |
   | DB 시험 | `npx vitest run tests/db` | 통과 / 실패 / 실행하지 않음 | 인자 없음, 마감 뒤 거부 같은 사유 포함 |

   - 「통과」는 종료 코드가 0일 때만 쓴다. 종료 코드가 0이 아니면 「실패」다.
   - 명령을 실제로 돌리지 않았으면 「실행하지 않음」이라 쓰고 이유를 적는다. 돌리지 않은 것을 「통과」로 쓰지 않는다.
3. **실패가 있으면** 표 아래에 실패한 점검마다 원문에서 오류가 난 파일과 줄을 그대로 옮겨 적는다. 원인을 추측해 고치자고 덧붙이지 않는다.
4. 맨 끝에 한 줄로 이 점검이 보지 않는 것을 적는다: 화면 배치, 배포 환경, 공고 2장 규칙(이는 `/quiz-rule-check`가 본다), `tests/redact.test.ts`(`tests/unit` 밖).
