> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 구현 전(`005_attempts.sql`이 아직 없음)의 시험 결과. 통과한 3개 중 `unknown attempt returns nothing`, `unknown contest returns nothing`은 함수가 없어서 오류가 나기 때문에 통과한 것이고, `direct insert into qz_attempts is denied`는 테이블 쓰기 권한이 처음부터 없어서 통과한 것임.
```
07a0708 docs: 작업 5 배포 앱에서 공고 2.6.10항 순서와 2.6.11항 표지 점검 확인, 시험 대회 정리
$ npx vitest run tests/db/attempts.test.ts
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 ❯ tests/db/attempts.test.ts (25 tests | 22 failed) 13318ms
   ❯ start (5)
     × player starts once and gets all approved questions 1020ms
     × order is stored: repeated reads return the same order 515ms
     × different players get different orders 680ms
     × second start is blocked even before submit 467ms
     × concurrent starts create one attempt 603ms
   ❯ time and question count (8)
     × blocked before start 397ms
     × blocked after end 587ms
     × blocked for an unknown contest 25ms
     × blocked with 4 approved questions 386ms
     × blocked with 21 approved questions 1373ms
     × allowed with 20 approved questions 1308ms
     × unapproved drafts are not counted or given 480ms
     × questions can still be read after the time limit and after the contest ended 469ms
   ❯ who can start (2)
     × setter cannot start any attempt 420ms
     × norole and anon cannot start 594ms
   ❯ reading (4)
     × other player cannot read my attempt questions 442ms
     × player cannot read qz_questions or qz_sources directly during attempt 454ms
     × player reads only own attempt rows and items 473ms
   ❯ direct writes are denied (2)
     × direct update and delete of own attempt and items are denied 453ms
   ❯ qz_contest_summary (4)
     × anon sees the title, times and approved count, and no own state 491ms
     × player sees none, then in_progress, then submitted 423ms
     × another player does not see my attempt 424ms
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
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
