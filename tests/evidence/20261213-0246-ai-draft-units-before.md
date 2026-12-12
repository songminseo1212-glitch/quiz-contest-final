> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 구현 전(`lib/ai/draft.ts`가 아직 없음)의 단위 시험 결과.
```
c34c44e test: 작업 9 AI 초안 단위 시험 먼저 쓰기 (해석, 요청, 시간 초과, 키 숨김). 구현이 없어 실패
$ npx vitest run tests/unit/draft.test.ts
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 ❯ tests/unit/draft.test.ts (0 test)
⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/unit/draft.test.ts [ tests/unit/draft.test.ts ]
Error: Cannot find package '@/lib/ai/draft' imported from D:/2601947_송민서/quiz-final/tests/unit/draft.test.ts
 ❯ tests/unit/draft.test.ts:4:1
      2| // AI 문항 초안(공고 2.5절, DESIGN 9장). 네트워크는 쓰지 않고 fetchImpl을 흉내 낸다.
      3| import { describe, expect, test } from 'vitest';
      4| import { parseDrafts, requestDrafts } from '@/lib/ai/draft';
       | ^
      5|
      6| const one = (n = 1) => ({
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯
 Test Files  1 failed (1)
      Tests  no tests
   Start at  02:46:16
   Duration  279ms (worker 97%, environment 3%)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
