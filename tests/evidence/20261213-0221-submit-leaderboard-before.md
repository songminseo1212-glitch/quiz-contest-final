> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 구현 전(`006_reads.sql`이 아직 없음)의 시험 결과. 출력을 줄이지 않고 전체를 저장함.
```
ef80fcf test: 작업 7 시험 먼저 쓰기 (제출, 지각, 점수, 내 답안과 공개, 화면 이탈, 응시 목록, 순위표). 구현이 없어 실패
$ npx vitest run tests/db/submit.test.ts tests/db/leaderboard.test.ts
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 ❯ tests/db/leaderboard.test.ts (10 tests | 10 failed) 5238ms
   ❯ leaderboard (10)
     × excludes late and unsubmitted attempts 970ms
     × is empty when nobody has submitted 438ms
     × ranks ties as 1, 1, 3 498ms
     × higher score beats faster time 508ms
     × same score, shorter time wins 536ms
     × elapsed is floored seconds 501ms
     × seconds that floor to the same value rank the same 509ms
     × anon can read leaderboard and response has no email or user_id 530ms
     × a player and a setter see the same leaderboard 478ms
     × unknown contest returns an empty list 32ms
 ❯ tests/db/submit.test.ts (22 tests | 22 failed) 14061ms
   ❯ submit scoring (4)
     × on-time submit scores correct answers 1016ms
     × partial answers count unanswered as wrong 482ms
     × an empty answer list is accepted and scores 0 534ms
     × answers use the number before shuffling, not the position on screen 505ms
   ❯ submit time limit (3)
     × late submit is accepted with score 0 549ms
     × a submit shortly before the limit is on time and shortly after is late 601ms
     × submit after contest end but within 5 minutes is on time 674ms
   ❯ submit rules (5)
     × second submit is blocked and responses unchanged 594ms
     × two submits at once record one result 506ms
     × foreign question, choice 0 or 5, duplicate question are blocked 1116ms
     × other player cannot submit my attempt 517ms
     × direct update of score, started_at, submitted_at, responses is denied 695ms
   ❯ my result and reveal (6)
     × my_result hides correct answers before reveal 662ms
     × still hidden right after the contest ends, before ends_at + 5 minutes 616ms
     × my_result shows correct answers after reveal 618ms
     × unanswered questions show no chosen text 551ms
     × a late attempt still sees its own result, with score 0 613ms
     × other players attempts and responses stay hidden after reveal 727ms
   ❯ leave count (4)
     × leave count increments by one only for own unsubmitted attempt 499ms
     × concurrent leaves are all counted 507ms
     × questions read shows the leave count 535ms
     × setter sees leave_count in attempt_list; others cannot 663ms
⎯⎯⎯⎯⎯⎯ Failed Tests 32 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > excludes late and unsubmitted attempts
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:49:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > is empty when nobody has submitted
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_leaderboard(p_contest_id) in the schema cache"
 ❯ board tests/db/leaderboard.test.ts:12:34
     10| const board = async (c: Client, contestId: string): Promise<Board> => {
     11|   const { data, error } = await c.rpc('qz_leaderboard', { p_contest_id…
     12|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     13|   return data as Board;
     14| };
 ❯ tests/db/leaderboard.test.ts:66:12
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > ranks ties as 1, 1, 3
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:71:15
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > higher score beats faster time
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:86:18
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > same score, shorter time wins
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:99:18
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > elapsed is floored seconds
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:112:15
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > seconds that floor to the same value rank the same
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:126:15
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > anon can read leaderboard and response has no email or user_id
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:139:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > a player and a setter see the same leaderboard
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ entry tests/db/leaderboard.test.ts:26:38
     24|     const answers = qs.map((q, i) => ({ question_id: q.question_id, ch…
     25|     const r = await player.rpc('qz_submit', { p_attempt_id: attemptId,…
     26|     expect(r.error?.message ?? null).toBeNull();
       |                                      ^
     27|   }
     28|   return attemptId;
 ❯ tests/db/leaderboard.test.ts:150:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/32]⎯
 FAIL  tests/db/leaderboard.test.ts > leaderboard > unknown contest returns an empty list
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_leaderboard(p_contest_id) in the schema cache"
 ❯ board tests/db/leaderboard.test.ts:12:34
     10| const board = async (c: Client, contestId: string): Promise<Board> => {
     11|   const { data, error } = await c.rpc('qz_leaderboard', { p_contest_id…
     12|   expect(error?.message ?? null).toBeNull();
       |                                  ^
     13|   return data as Board;
     14| };
 ❯ tests/db/leaderboard.test.ts:157:12
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/32]⎯
 FAIL  tests/db/submit.test.ts > submit scoring > on-time submit scores correct answers
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ tests/db/submit.test.ts:64:36
     62|     const { player, attemptId, qs } = await play(5);
     63|     const { data, error } = await submit(player, attemptId, answers(qs…
     64|     expect(error?.message ?? null).toBeNull();
       |                                    ^
     65|     expect(data).toEqual([{ score: 3, is_late: false }]);
     66|     const row = await attemptRow(attemptId);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[11/32]⎯
 FAIL  tests/db/submit.test.ts > submit scoring > partial answers count unanswered as wrong
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ tests/db/submit.test.ts:76:36
     74|     const { player, attemptId, qs } = await play(5);
     75|     const { data, error } = await submit(player, attemptId, answers(qs…
     76|     expect(error?.message ?? null).toBeNull();
       |                                    ^
     77|     expect(data).toEqual([{ score: 2, is_late: false }]);
     78|     expect(await responseCount(attemptId)).toBe(2);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[12/32]⎯
 FAIL  tests/db/submit.test.ts > submit scoring > an empty answer list is accepted and scores 0
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ tests/db/submit.test.ts:84:36
     82|     const { player, attemptId } = await play(5);
     83|     const { data, error } = await submit(player, attemptId, []);
     84|     expect(error?.message ?? null).toBeNull();
       |                                    ^
     85|     expect(data).toEqual([{ score: 0, is_late: false }]);
     86|   });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[13/32]⎯
 FAIL  tests/db/submit.test.ts > submit scoring > answers use the number before shuffling, not the position on screen
AssertionError: expected null to deeply equal [ { score: 5, is_late: false } ]
- Expected:
[
  {
    "is_late": false,
    "score": 5,
  },
]
+ Received:
null
 ❯ tests/db/submit.test.ts:93:18
     91|     const picks: Answer[] = qs.map((q) => ({ question_id: q.question_i…
     92|     const { data } = await submit(player, attemptId, picks);
     93|     expect(data).toEqual([{ score: 5, is_late: false }]);
       |                  ^
     94|   });
     95| });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[14/32]⎯
 FAIL  tests/db/submit.test.ts > submit time limit > late submit is accepted with score 0
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ tests/db/submit.test.ts:102:36
    100|     await shiftAttempt(attemptId, 315);
    101|     const { data, error } = await submit(player, attemptId, answers(qs…
    102|     expect(error?.message ?? null).toBeNull();
       |                                    ^
    103|     expect(data).toEqual([{ score: 0, is_late: true }]);
    104|     const row = await attemptRow(attemptId);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[15/32]⎯
 FAIL  tests/db/submit.test.ts > submit time limit > a submit shortly before the limit is on time and shortly after is late
AssertionError: expected null to deeply equal [ { score: 5, is_late: false } ]
- Expected:
[
  {
    "is_late": false,
    "score": 5,
  },
]
+ Received:
null
 ❯ tests/db/submit.test.ts:113:86
    111|     const early = await play(5);
    112|     await shiftAttempt(early.attemptId, 290);
    113|     expect((await submit(early.player, early.attemptId, answers(early.…
       |                                                                                      ^
    114|     const late = await play(5);
    115|     await shiftAttempt(late.attemptId, 305);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[16/32]⎯
 FAIL  tests/db/submit.test.ts > submit time limit > submit after contest end but within 5 minutes is on time
AssertionError: expected null to deeply equal [ { score: 4, is_late: false } ]
- Expected:
[
  {
    "is_late": false,
    "score": 4,
  },
]
+ Received:
null
 ❯ tests/db/submit.test.ts:124:68
    122|     const { data: c } = await admin().from('qz_contests').select('ends…
    123|     expect(new Date(c!.ends_at).getTime()).toBeLessThan(Date.now());
    124|     expect((await submit(player, attemptId, answers(qs, 4))).data).toE…
       |                                                                    ^
    125|   });
    126| });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[17/32]⎯
 FAIL  tests/db/submit.test.ts > submit rules > second submit is blocked and responses unchanged
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/submit.test.ts:133:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[18/32]⎯
 FAIL  tests/db/submit.test.ts > submit rules > two submits at once record one result
AssertionError: expected [] to have a length of 1 but got +0
- Expected
+ Received
- 1
+ 0
 ❯ tests/db/submit.test.ts:142:39
    140|     const { player, attemptId, qs } = await play(5);
    141|     const r = await Promise.all([submit(player, attemptId, answers(qs,…
    142|     expect(r.filter((x) => !x.error)).toHaveLength(1);
       |                                       ^
    143|     expect(r.find((x) => x.error)!.error!.message).toContain('QZ_BLOCK…
    144|     expect(await responseCount(attemptId)).toBe(5);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[19/32]⎯
 FAIL  tests/db/submit.test.ts > submit rules > foreign question, choice 0 or 5, duplicate question are blocked
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ tests/db/submit.test.ts:167:52
    165|     for (const [name, payload] of bad) {
    166|       const { error } = await submit(player, attemptId, payload);
    167|       expect(error?.message ?? `(${name}: 오류 없음)`).toContain('QZ_BLOCK…
       |                                                    ^
    168|     }
    169|     // 한 번도 받아들여지지 않았으므로 아직 제출 전이고, 올바른 답은 그대로 받는다.
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[20/32]⎯
 FAIL  tests/db/submit.test.ts > submit rules > other player cannot submit my attempt
AssertionError: expected 'Could not find the function public.qz…' to contain 'QZ_BLOCKED'
Expected: "QZ_BLOCKED"
Received: "Could not find the function public.qz_submit(p_answers, p_attempt_id) in the schema cache"
 ❯ expectBlocked tests/db/helpers.ts:53:39
     51| export async function expectBlocked(p: PromiseLike<{ error: { message?…
     52|   const { error } = await p;
     53|   expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
       |                                       ^
     54|   if (reason) expect(error!.message).toContain(reason);
     55| }
 ❯ tests/db/submit.test.ts:177:5
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[21/32]⎯
 FAIL  tests/db/submit.test.ts > submit rules > direct update of score, started_at, submitted_at, responses is denied
AssertionError: expected [] to have a length of 5 but got +0
- Expected
+ Received
- 5
+ 0
 ❯ tests/db/submit.test.ts:203:18
    201|     expect(delResp.error !== null || (delResp.data ?? []).length === 0…
    202|     const { data } = await admin().from('qz_responses').select('choice…
    203|     expect(data).toHaveLength(5);
       |                  ^
    204|     expect((await attemptRow(attemptId)).score).toBe(2);
    205|   });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[22/32]⎯
 FAIL  tests/db/submit.test.ts > my result and reveal > my_result hides correct answers before reveal
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_my_result(p_contest_id) in the schema cache"
 ❯ tests/db/submit.test.ts:214:36
    212|     await submit(player, attemptId, answers(qs, 3));
    213|     const { data, error } = await myResult(player, contestId);
    214|     expect(error?.message ?? null).toBeNull();
       |                                    ^
    215|     expect(data).toHaveLength(5);
    216|     expect(data!.map((r: { position: number }) => r.position)).toEqual…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[23/32]⎯
 FAIL  tests/db/submit.test.ts > my result and reveal > still hidden right after the contest ends, before ends_at + 5 minutes
TypeError: Cannot read properties of null (reading 'every')
 ❯ tests/db/submit.test.ts:235:18
    233|     await shiftContest(contestId, 31); // 종료는 2분 전, 공개는 3분 뒤
    234|     const { data } = await myResult(player, contestId);
    235|     expect(data!.every((r: { revealed: boolean; correct_choice_text: s…
       |                  ^
    236|   });
    237|
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[24/32]⎯
 FAIL  tests/db/submit.test.ts > my result and reveal > my_result shows correct answers after reveal
AssertionError: Target cannot be null or undefined.
 ❯ tests/db/submit.test.ts:243:18
    241|     await shiftContest(contestId, 40); // 공개 시각이 지났다
    242|     const { data } = await myResult(player, contestId);
    243|     expect(data).toHaveLength(5);
       |                  ^
    244|     for (const r of data!) {
    245|       expect(r.revealed).toBe(true);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[25/32]⎯
 FAIL  tests/db/submit.test.ts > my result and reveal > unanswered questions show no chosen text
TypeError: Cannot read properties of null (reading 'filter')
 ❯ tests/db/submit.test.ts:264:18
    262|     await submit(player, attemptId, answers(qs, 5).slice(0, 2));
    263|     const { data } = await myResult(player, contestId);
    264|     expect(data!.filter((r: { my_choice_text: string | null }) => r.my…
       |                  ^
    265|   });
    266|
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[26/32]⎯
 FAIL  tests/db/submit.test.ts > my result and reveal > a late attempt still sees its own result, with score 0
TypeError: Cannot read properties of null (reading 'every')
 ❯ tests/db/submit.test.ts:272:18
    270|     await submit(player, attemptId, answers(qs, 5));
    271|     const { data } = await myResult(player, contestId);
    272|     expect(data!.every((r: { score: number; is_late: boolean }) => r.s…
       |                  ^
    273|   });
    274|
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[27/32]⎯
 FAIL  tests/db/submit.test.ts > my result and reveal > other players attempts and responses stay hidden after reveal
AssertionError: expected Set{} to deeply equal Set{ '0069d15d-3b48-4062-86e6-ba8ce6…' }
- Expected
+ Received
- Set {
-   "0069d15d-3b48-4062-86e6-ba8ce69d16e1",
- }
+ Set {}
 ❯ tests/db/submit.test.ts:285:65
    283|     expect(attempts.data).toEqual([{ id: attemptB }]);
    284|     const resp = await b.from('qz_responses').select('attempt_id').in(…
    285|     expect(new Set((resp.data ?? []).map((r) => r.attempt_id))).toEqua…
       |                                                                 ^
    286|     const mine = await myResult(b, contestId);
    287|     expect(mine.data!.every((r: { score: number }) => r.score === 1)).…
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[28/32]⎯
 FAIL  tests/db/submit.test.ts > leave count > leave count increments by one only for own unsubmitted attempt
AssertionError: expected null to be 1 // Object.is equality
- Expected:
1
+ Received:
null
 ❯ tests/db/submit.test.ts:296:57
    294|   test('leave count increments by one only for own unsubmitted attempt…
    295|     const { player, attemptId, qs } = await play(5);
    296|     expect((await recordLeave(player, attemptId)).data).toBe(1);
       |                                                         ^
    297|     expect((await recordLeave(player, attemptId)).data).toBe(2);
    298|     expect((await attemptRow(attemptId)).leave_count).toBe(2);
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[29/32]⎯
 FAIL  tests/db/submit.test.ts > leave count > concurrent leaves are all counted
AssertionError: expected false to be true // Object.is equality
- Expected
+ Received
- true
+ false
 ❯ tests/db/submit.test.ts:314:38
    312|     const { player, attemptId } = await play(5);
    313|     const r = await Promise.all([recordLeave(player, attemptId), recor…
    314|     expect(r.every((x) => !x.error)).toBe(true);
       |                                      ^
    315|     expect(r.map((x) => x.data as number).sort()).toEqual([1, 2, 3]);
    316|   });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[30/32]⎯
 FAIL  tests/db/submit.test.ts > leave count > questions read shows the leave count
AssertionError: expected +0 to be 1 // Object.is equality
- Expected
+ Received
- 1
+ 0
 ❯ tests/db/submit.test.ts:322:34
    320|     await recordLeave(player, attemptId);
    321|     const { data } = await player.rpc('qz_attempt_questions', { p_atte…
    322|     expect(data![0].leave_count).toBe(1);
       |                                  ^
    323|   });
    324|
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[31/32]⎯
 FAIL  tests/db/submit.test.ts > leave count > setter sees leave_count in attempt_list; others cannot
AssertionError: expected 'Could not find the function public.qz…' to be null
- Expected:
null
+ Received:
"Could not find the function public.qz_attempt_list(p_contest_id) in the schema cache"
 ❯ tests/db/submit.test.ts:334:36
    332|     const setter = await asUser('setterA');
    333|     const { data, error } = await attemptList(setter, contestId);
    334|     expect(error?.message ?? null).toBeNull();
       |                                    ^
    335|     expect(data).toHaveLength(2);
    336|     expect(Object.keys(data![0]).sort()).toEqual(
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[32/32]⎯
 Test Files  2 failed (2)
      Tests  32 failed (32)
   Start at  02:21:11
   Duration  14.44s (tests 99%, import 1%)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
