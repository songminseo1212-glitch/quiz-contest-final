git log -1 --oneline: 30ddcb8 feat: 승인 규칙 비교에서 보이지 않는 글자 지우기, 선택지 NFKC, 글자 없는 근거 막기(007, 아직 적용 전) | 배포 화면 build-sha: 6a71d42
배포판(6a71d42)과 HEAD 사이의 앱 코드 차이(tests, docs, *.md, .claude, report 제외): 있음:
db/migrations/007_approval_invisible_chars.sql

# 시험 실행 기록: questions-task12-before

- 실행 시각(KST): 2026-12-13 15:49:01
- 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임(긴 응답 본문은 줄인 곳에 「…(줄임, 전체 N자)」를 표시함).
- 판정은 이 파일에 적지 않는다. 요청과 응답만 남긴다.

```
$ npx vitest run tests/db/questions.test.ts -t task12

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ❯ tests/db/questions.test.ts (62 tests | 11 failed | 49 skipped) 4771ms
   ↓ save and approve (23)
     ↓ saved question starts as draft
     ↓ keeps criterion, evidence, source and origin
     ↓ approves a valid draft
     ↓ approves without criterion when there is no superlative (F5-2)
     ↓ blocks superlative 가장 in body without criterion
     ↓ blocks superlative 최초 in body without criterion
     ↓ blocks superlative 최고 in body without criterion
     ↓ blocks superlative 제일 in body without criterion
     ↓ blocks superlative 최대 in body without criterion
     ↓ blocks superlative 최소 in body without criterion
     ↓ approves superlative in body when criterion is given
     ↓ blocks superlative in a choice without criterion
     ↓ blocks evidence not in source
     ↓ blocks blank evidence
     ↓ blocks when source is empty
     ↓ approves evidence that differs only in whitespace
     ↓ blocks evidence that differs in characters
     ↓ blocks blank evidence_source
     ↓ blocks duplicate choices ignoring case and spaces
     ↓ editing approved question returns it to draft
     ↓ editing keeps the original origin
     ↓ delete removes the question
     ↓ approving more than 20 is not blocked (F5-10)
   ❯ task12 invisible characters (13)
     × blocks superlative split by zero width space in body (V1) 771ms
     × blocks superlative split by zero width joiner in a choice (V1c) 329ms
     × blocks criterion that is only a zero width space (V3d) 297ms
     × blocks criterion that is only a hangul filler 278ms
     × blocks evidence_source that is only a zero width space (V3a) 265ms
     × blocks evidence_source that is only a hangul filler 281ms
     × blocks choices that differ only by a zero width space (V2a) 259ms
     × blocks choices that differ only by full width form (V2b) 301ms
     × blocks evidence with no letter or digit (V4b) 250ms
     × approves when only the source has a zero width space 239ms
     × approves when only the evidence has a zero width space (V4c) 328ms
     ✓ stored text keeps the original characters 558ms
     ✓ single letter evidence that is in the source is still approved (V4a, not fixed) 280ms
   ↓ invalid input to qz_save_question (8)
     ↓ blocks blank body
     ↓ blocks 3 choices
     ↓ blocks 5 choices
     ↓ blocks blank choice
     ↓ blocks correct 0
     ↓ blocks correct 5
     ↓ blocks unknown origin
     ↓ html and script text is stored as plain text
   ↓ source (4)
     ↓ source change before start unapproves only broken ones
     ↓ source change that breaks nothing returns 0
     ↓ source over 20000 characters is blocked
     ↓ source change after start is blocked
   ↓ after start (4)
     ↓ save after start is blocked
     ↓ delete after start is blocked
     ↓ approve after start is blocked
     ↓ editing an approved question after start is blocked and it stays approved
   ↓ who may write (5)
     ↓ other setter cannot touch questions or source
     ↓ a question id from another contest cannot be edited through my own contest
     ↓ player and norole cannot save, approve or delete
     ↓ anon cannot execute the write functions
     ↓ unknown question is blocked
   ↓ who may read (2)
     ↓ owner reads own questions and source
     ↓ player, other setter, norole and anon cannot read qz_questions or qz_sources
   ↓ direct table writes (3)
     ↓ approved cannot be set by direct update
     ↓ a question cannot be inserted already approved
     ↓ a question cannot be deleted directly

 Test Files  1 failed (1)
      Tests  11 failed | 2 passed | 49 skipped (62)
   Start at  15:49:04
   Duration  5.27s (tests 95%, transform 3%, import 2%)


⎯⎯⎯⎯⎯⎯ Failed Tests 11 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks superlative split by zero width space in body (V1)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:174:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks superlative split by zero width joiner in a choice (V1c)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:179:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks criterion that is only a zero width space (V3d)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:184:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks criterion that is only a hangul filler
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:189:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks evidence_source that is only a zero width space (V3a)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:194:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks evidence_source that is only a hangul filler
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:199:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks choices that differ only by a zero width space (V2a)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:204:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks choices that differ only by full width form (V2b)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:209:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > blocks evidence with no letter or digit (V4b)
AssertionError: expected '(오류 없음)' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "(오류 없음)"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/questions.test.ts:214:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > approves when only the source has a zero width space
AssertionError: expected { code: 'P0001', details: null, …(2) } to be null

- Expected:
null

+ Received:
{
  "code": "P0001",
  "details": null,
  "hint": null,
  "message": "QZ_BLOCKED:근거 문장이 자료에 없습니다.",
}

 ❯ tests/db/questions.test.ts:220:47
    218|   test('approves when only the source has a zero width space', async (…
    219|     const { setter, id } = await draft({ evidence: '근거 문장입니다.' }, '근거​…
    220|     expect((await approve(setter, id)).error).toBeNull();
       |                                               ^
    221|     expect(await approved(id)).toBe(true);
    222|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/11]⎯

 FAIL  tests/db/questions.test.ts > task12 invisible characters > approves when only the evidence has a zero width space (V4c)
AssertionError: expected { code: 'P0001', details: null, …(2) } to be null

- Expected:
null

+ Received:
{
  "code": "P0001",
  "details": null,
  "hint": null,
  "message": "QZ_BLOCKED:근거 문장이 자료에 없습니다.",
}

 ❯ tests/db/questions.test.ts:226:47
    224|   test('approves when only the evidence has a zero width space (V4c)',…
    225|     const { setter, id } = await draft({ evidence: '근거​ 문장입니다.' });
    226|     expect((await approve(setter, id)).error).toBeNull();
       |                                               ^
    227|     expect(await approved(id)).toBe(true);
    228|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/11]⎯

npm notice
npm notice New major version of npm available! 11.17.0 -> 12.2.3
npm notice Changelog: https://github.com/npm/cli/releases/tag/v12.2.3
npm notice To update run: npm install -g npm@12.2.3
npm notice

종료 코드: 1
```

## 덧붙임(클로드, 2026-12-13 15:50 KST)

- HEAD(30ddcb8)에는 007 파일이 있지만 DB에는 적용 전이다. 위 「앱 코드 차이: 있음」은 이 파일 하나이고, 시험은 004의 승인 함수로 돌았다.
- V4c(`approves when only the evidence has a zero width space`)는 고치기 전에는 근거 문장이 자료에 없다고 막혀 실패하는 것이 맞았다. 클로드가 앞서 「통과 3개」에 넣은 예상이 틀렸다.
