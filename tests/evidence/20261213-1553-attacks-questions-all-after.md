git log -1 --oneline: b32a2d6 test: 마이그레이션 007 적용 기록(MCP 응답, 함수 상태와 동작) | 배포 화면 build-sha: 6a71d42
배포판(6a71d42)과 HEAD 사이의 앱 코드 차이(tests, docs, *.md, .claude, report 제외): 있음:
db/migrations/007_approval_invisible_chars.sql

# 시험 실행 기록: questions-all-after

- 실행 시각(KST): 2026-12-13 15:52:57
- 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임(긴 응답 본문은 줄인 곳에 「…(줄임, 전체 N자)」를 표시함).
- 판정은 이 파일에 적지 않는다. 요청과 응답만 남긴다.

```
$ npx vitest run tests/db/questions.test.ts

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ❯ tests/db/questions.test.ts (62 tests | 1 failed) 22858ms
   ❯ save and approve (23)
     × saved question starts as draft 5022ms
     ✓ keeps criterion, evidence, source and origin 3701ms
     ✓ approves a valid draft 413ms
     ✓ approves without criterion when there is no superlative (F5-2) 283ms
     ✓ blocks superlative 가장 in body without criterion 366ms
     ✓ blocks superlative 최초 in body without criterion 256ms
     ✓ blocks superlative 최고 in body without criterion 284ms
     ✓ blocks superlative 제일 in body without criterion 245ms
     ✓ blocks superlative 최대 in body without criterion 274ms
     ✓ blocks superlative 최소 in body without criterion 228ms
     ✓ approves superlative in body when criterion is given 221ms
     ✓ blocks superlative in a choice without criterion 220ms
     ✓ blocks evidence not in source 184ms
     ✓ blocks blank evidence 177ms
     ✓ blocks when source is empty 161ms
     ✓ approves evidence that differs only in whitespace 203ms
     ✓ blocks evidence that differs in characters 236ms
     ✓ blocks blank evidence_source 184ms
     ✓ blocks duplicate choices ignoring case and spaces 190ms
     ✓ editing approved question returns it to draft 378ms
     ✓ editing keeps the original origin 219ms
     ✓ delete removes the question 241ms
     ✓ approving more than 20 is not blocked (F5-10) 1925ms
   ✓ task12 invisible characters (13)
     ✓ blocks superlative split by zero width space in body (V1) 156ms
     ✓ blocks superlative split by zero width joiner in a choice (V1c) 152ms
     ✓ blocks criterion that is only a zero width space (V3d) 145ms
     ✓ blocks criterion that is only a hangul filler 126ms
     ✓ blocks evidence_source that is only a zero width space (V3a) 134ms
     ✓ blocks evidence_source that is only a hangul filler 121ms
     ✓ blocks choices that differ only by a zero width space (V2a) 119ms
     ✓ blocks choices that differ only by full width form (V2b) 154ms
     ✓ blocks evidence with no letter or digit (V4b) 153ms
     ✓ approves when only the source has a zero width space 177ms
     ✓ approves when only the evidence has a zero width space (V4c) 189ms
     ✓ stored text keeps the original characters 143ms
     ✓ single letter evidence that is in the source is still approved (V4a, not fixed) 120ms
   ✓ invalid input to qz_save_question (8)
     ✓ blocks blank body 55ms
     ✓ blocks 3 choices 81ms
     ✓ blocks 5 choices 58ms
     ✓ blocks blank choice 48ms
     ✓ blocks correct 0 58ms
     ✓ blocks correct 5 67ms
     ✓ blocks unknown origin 76ms
     ✓ html and script text is stored as plain text 136ms
   ✓ source (4)
     ✓ source change before start unapproves only broken ones 312ms
     ✓ source change that breaks nothing returns 0 163ms
     ✓ source over 20000 characters is blocked 308ms
     ✓ source change after start is blocked 290ms
   ✓ after start (4)
     ✓ save after start is blocked 275ms
     ✓ delete after start is blocked 249ms
     ✓ approve after start is blocked 317ms
     ✓ editing an approved question after start is blocked and it stays approved 238ms
   ✓ who may write (5)
     ✓ other setter cannot touch questions or source 465ms
     ✓ a question id from another contest cannot be edited through my own contest 199ms
     ✓ player and norole cannot save, approve or delete 577ms
     ✓ anon cannot execute the write functions 236ms
     ✓ unknown question is blocked 20ms
   ✓ who may read (2)
     ✓ owner reads own questions and source 168ms
     ✓ player, other setter, norole and anon cannot read qz_questions or qz_sources 341ms
   ✓ direct table writes (3)
     ✓ approved cannot be set by direct update 161ms
     ✓ a question cannot be inserted already approved 89ms
     ✓ a question cannot be deleted directly 148ms

 Test Files  1 failed (1)
      Tests  1 failed | 61 passed (62)
   Start at  15:52:59
   Duration  23.24s (tests 99%, import 1%)


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/db/questions.test.ts > save and approve > saved question starts as draft
TestTimeoutError: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/db/questions.test.ts:66:3
     64|
     65| describe('save and approve', () => {
     66|   test('saved question starts as draft', async () => {
       |   ^
     67|     const { id } = await draft();
     68|     expect(await approved(id)).toBe(false);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


종료 코드: 1
```
