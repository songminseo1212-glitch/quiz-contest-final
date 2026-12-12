> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 구현 전(`005_attempts.sql`이 아직 없음)의 시험 결과. 통과한 3개 중 `unknown attempt returns nothing`, `unknown contest returns nothing`은 함수가 없어서 오류가 나기 때문에 통과한 것이고, `direct insert into qz_attempts is denied`는 테이블 쓰기 권한이 처음부터 없어서 통과한 것임.
```
bbea655 docs: 작업 6 시험 구현 전 결과(22개 실패, 3개 통과) 증거
$ npx vitest run tests/db/attempts.test.ts
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 ❯ tests/db/attempts.test.ts (25 tests | 22 failed) 14540ms
   ❯ start (5)
     × player starts once and gets all approved questions 2256ms
     × order is stored: repeated reads return the same order 543ms
     × different players get different orders 649ms
     × second start is blocked even before submit 441ms
     × concurrent starts create one attempt 547ms
   ❯ time and question count (8)
     × blocked before start 368ms
     × blocked after end 479ms
     × blocked for an unknown contest 21ms
     × blocked with 4 approved questions 467ms
     × blocked with 21 approved questions 1443ms
     × allowed with 20 approved questions 1398ms
     × unapproved drafts are not counted or given 513ms
     × questions can still be read after the time limit and after the contest ended 477ms
   ❯ who can start (2)
     × setter cannot start any attempt 456ms
     × norole and anon cannot start 500ms
   ❯ reading (4)
     × other player cannot read my attempt questions 378ms
     × player cannot read qz_questions or qz_sources directly during attempt 509ms
     × player reads only own attempt rows and items 422ms
   ❯ direct writes are denied (2)
     × direct update and delete of own attempt and items are denied 513ms
   ❯ qz_contest_summary (4)
     × anon sees the title, times and approved count, and no own state 454ms
     × player sees none, then in_progress, then submitted 420ms
     × another player does not see my attempt 478ms
⎯⎯⎯⎯⎯⎯ Failed Tests 22 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/db/attempts.test.ts > start > player starts once and gets all approved questions
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:57:23
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/21]⎯
 FAIL  tests/db/attempts.test.ts > start > order is stored: repeated reads return the same order
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:90:23
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/21]⎯
 FAIL  tests/db/attempts.test.ts > start > different players get different orders
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:103:51
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/21]⎯
 FAIL  tests/db/attempts.test.ts > start > second start is blocked even before submit
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:112:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/21]⎯
 FAIL  tests/db/attempts.test.ts > start > concurrent starts create one attempt
AssertionError: expected [] to have a length of 1 but got +0
- Expected
+ Received
- 1
+ 0
 ❯ tests/db/attempts.test.ts:120:39
    118|     const player = await asUser('playerB');
    119|     const r = await Promise.all([start(player, contestId), start(playe…
    120|     expect(r.filter((x) => !x.error)).toHaveLength(1);
       |                                       ^
    121|     const failed = r.find((x) => x.error)!;
    122|     expect(failed.error!.message).toContain('QZ_BLOCKED');
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > blocked before start
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/attempts.test.ts:136:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > blocked after end
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/attempts.test.ts:142:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > blocked for an unknown contest
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/attempts.test.ts:146:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > blocked with 4 approved questions
 FAIL  tests/db/attempts.test.ts > time and question count > blocked with 21 approved questions
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/attempts.test.ts:153:7
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > allowed with 20 approved questions
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:163:25
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > unapproved drafts are not counted or given
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:188:35
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/21]⎯
 FAIL  tests/db/attempts.test.ts > time and question count > questions can still be read after the time limit and after the contest ended
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:196:23
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/21]⎯
 FAIL  tests/db/attempts.test.ts > who can start > setter cannot start any attempt
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/attempts.test.ts:209:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/21]⎯
 FAIL  tests/db/attempts.test.ts > who can start > norole and anon cannot start
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/attempts.test.ts:215:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/21]⎯
 FAIL  tests/db/attempts.test.ts > reading > other player cannot read my attempt questions
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:228:23
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/21]⎯
 FAIL  tests/db/attempts.test.ts > reading > player cannot read qz_questions or qz_sources directly during attempt
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:241:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/21]⎯
 FAIL  tests/db/attempts.test.ts > reading > player reads only own attempt rows and items
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:250:22
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/21]⎯
 FAIL  tests/db/attempts.test.ts > direct writes are denied > direct update and delete of own attempt and items are denied
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:277:23
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/21]⎯
 FAIL  tests/db/attempts.test.ts > qz_contest_summary > anon sees the title, times and approved count, and no own state
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_contest_summary(p_contest_id) in the schema cache"
 ❯ tests/db/attempts.test.ts:298:36
    296|     const { contestId } = await startedContest(5);
    297|     const { data, error } = await summary(anonClient(), contestId);
    298|     expect(error?.message ?? null).toBeNull();
       |                                    ^
    299|     expect(data).toHaveLength(1);
    300|     const s = data![0];
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/21]⎯
 FAIL  tests/db/attempts.test.ts > qz_contest_summary > player sees none, then in_progress, then submitted
TypeError: Cannot read properties of null (reading '0')
 ❯ tests/db/attempts.test.ts:312:55
    310|     const { contestId } = await startedContest(5);
    311|     const player = await asUser('playerA');
    312|     const before = (await summary(player, contestId)).data![0];
       |                                                       ^
    313|     expect(before.my_state).toBe('none');
    314|     expect(before.my_attempt_id).toBeNull();
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[20/21]⎯
 FAIL  tests/db/attempts.test.ts > qz_contest_summary > another player does not see my attempt
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_start_attempt(p_contest_id) in the schema cache"
 ❯ begin tests/db/attempts.test.ts:38:34
     36| async function begin(c: Client, contestId: string): Promise<string> {
     37|   const { data, error } = await start(c, contestId);
     38|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     39|   return data as string;
     40| }
 ❯ tests/db/attempts.test.ts:332:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[21/21]⎯
 Test Files  1 failed (1)
      Tests  22 failed | 3 passed (25)
   Start at  02:09:15
   Duration  14.91s (tests 99%, import 1%)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
