git log -1 --oneline: b32a2d6 test: 마이그레이션 007 적용 기록(MCP 응답, 함수 상태와 동작) | 배포 화면 build-sha: 6a71d42
배포판(6a71d42)과 HEAD 사이의 앱 코드 차이(tests, docs, *.md, .claude, report 제외): 있음:
db/migrations/007_approval_invisible_chars.sql

# 시험 실행 기록: questions-task12-after

- 실행 시각(KST): 2026-12-13 15:52:24
- 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임(긴 응답 본문은 줄인 곳에 「…(줄임, 전체 N자)」를 표시함).
- 판정은 이 파일에 적지 않는다. 요청과 응답만 남긴다.

```
$ npx vitest run tests/db/questions.test.ts -t task12

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ✓ tests/db/questions.test.ts (62 tests | 49 skipped) 5779ms
   ✓ task12 invisible characters (13)
     ✓ blocks superlative split by zero width space in body (V1) 1123ms
     ✓ blocks evidence_source that is only a zero width space (V3a) 306ms
     ✓ approves when only the source has a zero width space 444ms
     ✓ approves when only the evidence has a zero width space (V4c) 347ms
     ✓ single letter evidence that is in the source is still approved (V4a, not fixed) 758ms

 Test Files  1 passed (1)
      Tests  13 passed | 49 skipped (62)
   Start at  15:52:26
   Duration  6.16s (tests 98%, import 2%)


종료 코드: 0
```
