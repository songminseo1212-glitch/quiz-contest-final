> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 구현 전(`lib/leave.ts`, `lib/answers.ts`가 아직 없음)의 단위 시험 결과. 시험 파일을 읽지 못해 시험이 하나도 돌지 않고 실패함.
```
9aa99c7 test: 작업 8 단위 시험 먼저 쓰기 (화면 이탈 세기, 고른 답 보관). 구현이 없어 실패
$ npx vitest run tests/unit/leave.test.ts tests/unit/answers.test.ts
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 ❯ tests/unit/answers.test.ts (0 test)
 ❯ tests/unit/leave.test.ts (0 test)
⎯⎯⎯⎯⎯⎯ Failed Suites 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/answers.test.ts [ tests/unit/answers.test.ts ]
Error: Cannot find package '@/lib/answers' imported from D:/2601947_송민서/quiz-final/tests/unit/answers.test.ts
 ❯ tests/unit/answers.test.ts:5:1
      3| // jsdom이 설치돼 있지 않아, localStorage를 Map으로 흉내 낸다. 실제 브라우저의 새로 고침은 작업 8 6…
      4| import { afterEach, beforeEach, describe, expect, test, vi } from 'vit…
      5| import { loadAnswers, saveAnswer } from '@/lib/answers';
       | ^
      6|
      7| let store: Map<string, string>;
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
 FAIL  tests/unit/leave.test.ts [ tests/unit/leave.test.ts ]
Error: Cannot find package '@/lib/leave' imported from D:/2601947_송민서/quiz-final/tests/unit/leave.test.ts
 ❯ tests/unit/leave.test.ts:5:1
      3| // jsdom이 설치돼 있지 않아, 노드의 EventTarget으로 문서와 창을 흉내 낸다.
      4| import { describe, expect, test } from 'vitest';
      5| import { createLeaveTracker } from '@/lib/leave';
       | ^
      6|
      7| function fakeEnv() {
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
 Test Files  2 failed (2)
      Tests  no tests
   Start at  02:29:10
   Duration  292ms (worker 97%, environment 3%)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
