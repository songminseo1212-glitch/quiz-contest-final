> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
```
c9b3d14 chore: AGENTS.md를 .gitignore에 넣고, 질문 답과 채점용 계정 확인 증거 기록
$ npx vitest run tests/unit/kst.test.ts tests/db/contests.test.ts

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ❯ tests/unit/kst.test.ts (0 test)
 ❯ tests/db/contests.test.ts (20 tests | 19 failed) 1261ms
   ❯ qz_create_contest (13)
     × setter creates contest and anon sees it in the list 304ms
     × creates contest starting in the current minute 33ms
     × rejects start before current minute 64ms
     × rejects bad length: 5 minutes 59 seconds 46ms
     × rejects bad length: 24 hours 1 minute 53ms
     × accepts exactly 6 minutes 65ms
     × accepts exactly 24 hours 47ms
     × rejects empty title 50ms
     × rejects blank title 39ms
     × rejects 101 characters 38ms
     × accepts a 100 character title 35ms
     × player and norole cannot create 192ms
   ❯ qz_update_contest (7)
     × owner updates before start 52ms
     × owner cannot update to invalid values 24ms
     × other setter cannot update 47ms
     × player cannot update 29ms
     × unknown contest is blocked 28ms
     × owner cannot update after start 34ms
     × anon cannot execute qz_update_contest 28ms

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/kst.test.ts [ tests/unit/kst.test.ts ]
Error: Cannot find package '@/lib/kst' imported from D:/2601947_송민서/quiz-final/tests/unit/kst.test.ts
 ❯ tests/unit/kst.test.ts:3:1
      1| // 2026-12-13 01:09 KST
      2| import { describe, expect, test } from 'vitest';
      3| import { contestStatus, formatKst, parseKstInput } from '@/lib/kst';
       | ^
      4|
      5| describe('parseKstInput', () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/16]⎯


⎯⎯⎯⎯⎯⎯ Failed Tests 19 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > setter creates contest and anon sees it in the list
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:26:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > creates contest starting in the current minute
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_create_contest with parameters p_ends_at, p_starts_at, p_title or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache",
}

 ❯ tests/db/contests.test.ts:37:19
     35|     const start = await startOfThisMinute();
     36|     const { data, error } = await create(setter, '[시험] 지금 이 분', start,…
     37|     expect(error).toBeNull();
       |                   ^
     38|     await admin().from('qz_contests').delete().eq('id', data);
     39|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > rejects start before current minute
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/contests.test.ts:44:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > rejects bad length: 5 minutes 59 seconds
 FAIL  tests/db/contests.test.ts > qz_create_contest > rejects bad length: 24 hours 1 minute
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/contests.test.ts:53:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > accepts exactly 6 minutes
 FAIL  tests/db/contests.test.ts > qz_create_contest > accepts exactly 24 hours
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_create_contest with parameters p_ends_at, p_starts_at, p_title or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache",
}

 ❯ tests/db/contests.test.ts:63:19
     61|     const start = new Date(Date.now() + 10 * MIN);
     62|     const { data, error } = await create(setter, '[시험] 경계', start, new…
     63|     expect(error).toBeNull();
       |                   ^
     64|     await admin().from('qz_contests').delete().eq('id', data);
     65|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > rejects empty title
 FAIL  tests/db/contests.test.ts > qz_create_contest > rejects blank title
 FAIL  tests/db/contests.test.ts > qz_create_contest > rejects 101 characters
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/contests.test.ts:74:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > accepts a 100 character title
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_create_contest with parameters p_ends_at, p_starts_at, p_title or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache",
}

 ❯ tests/db/contests.test.ts:81:19
     79|     const start = new Date(Date.now() + 10 * MIN);
     80|     const { data, error } = await create(setter, '가'.repeat(100), star…
     81|     expect(error).toBeNull();
       |                   ^
     82|     await admin().from('qz_contests').delete().eq('id', data);
     83|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/16]⎯

 FAIL  tests/db/contests.test.ts > qz_create_contest > player and norole cannot create
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/contests.test.ts:88:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > owner updates before start
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:105:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > owner cannot update to invalid values
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:116:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > other setter cannot update
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:127:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > player cannot update
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:138:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > unknown contest is blocked
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_update_contest(p_ends_at, p_id, p_starts_at, p_title) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/contests.test.ts:145:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > owner cannot update after start
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:153:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/16]⎯

 FAIL  tests/db/contests.test.ts > qz_update_contest > anon cannot execute qz_update_contest
Error: 대회 만들기 실패: Could not find the function public.qz_create_contest(p_ends_at, p_starts_at, p_title) in the schema cache
 ❯ makeContest tests/db/helpers.ts:82:20
     80|     p_ends_at: endsAt.toISOString(),
     81|   });
     82|   if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
       |                    ^
     83|   madeContests.push(data as string);
     84|   return data as string;
 ❯ tests/db/contests.test.ts:162:16

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/16]⎯


 Test Files  2 failed (2)
      Tests  19 failed | 1 passed (20)
   Start at  01:10:12
   Duration  1.66s (tests 89%, import 9%, worker 1%, transform 1%)

```
