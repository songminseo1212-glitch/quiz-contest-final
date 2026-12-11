> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

작업 3 2단계: qz_choose_role과 lib/result.ts를 만들기 전에 시험이 실패하는지 확인함.

```
d33f543 test: 작업 3 역할 고르기와 결과 문구 시험 (구현 전)
$ npx vitest run tests/db/profiles.test.ts tests/unit/result.test.ts

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ❯ tests/unit/result.test.ts (0 test)
 ❯ tests/db/profiles.test.ts (4 tests | 4 failed) 2060ms
   × rejects invalid role, empty or long name, and names with @ 105ms
   × norole user chooses role once 44ms
   × player with a role cannot choose again 225ms
   × anon cannot execute qz_choose_role 57ms

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/result.test.ts [ tests/unit/result.test.ts ]
Error: Cannot find package '@/lib/result' imported from D:/2601947_송민서/quiz-final/tests/unit/result.test.ts
 ❯ tests/unit/result.test.ts:3:1
      1| // 2026-12-12 00:56 KST
      2| import { expect, test, vi } from 'vitest';
      3| import { toResultMessage } from '@/lib/result';
       | ^
      4|
      5| test('maps blocked', () =>

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯


⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/db/profiles.test.ts > rejects invalid role, empty or long name, and names with @
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_choose_role(p_display_name, p_role) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/profiles.test.ts:20:3

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/db/profiles.test.ts > norole user chooses role once
AssertionError: expected { code: 'PGRST202', …(3) } to be null

- Expected:
null

+ Received:
{
  "code": "PGRST202",
  "details": "Searched for the function public.qz_choose_role with parameters p_display_name, p_role or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.",
  "hint": null,
  "message": "Could not find the function public.qz_choose_role(p_display_name, p_role) in the schema cache",
}

 ❯ tests/db/profiles.test.ts:30:98
     28| test('norole user chooses role once', async () => {
     29|   const c = await asUser('norole');
     30|   expect((await c.rpc('qz_choose_role', { p_display_name: ' 시험무역할 ', p…
       |                                                                                                  ^
     31|   await expectBlocked(c.rpc('qz_choose_role', { p_display_name: '다른이름'…
     32|   const { data } = await admin().from('qz_profiles').select('display_n…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/db/profiles.test.ts > player with a role cannot choose again
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'

Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_choose_role(p_display_name, p_role) in the schema cache"

 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/profiles.test.ts:38:3

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/db/profiles.test.ts > anon cannot execute qz_choose_role
AssertionError: expected 'PGRST202' to be '42501' // Object.is equality

Expected: "42501"
Received: "PGRST202"

 ❯ tests/db/profiles.test.ts:46:23
     44|   const { error } = await anonClient().rpc('qz_choose_role', { p_displ…
     45|   expect(error).not.toBeNull();
     46|   expect(error!.code).toBe('42501');
       |                       ^
     47| });
     48|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  2 failed (2)
      Tests  4 failed (4)
   Start at  00:57:12
   Duration  2.47s (tests 92%, import 5%, transform 2%, worker 1%)

exit=1
```
