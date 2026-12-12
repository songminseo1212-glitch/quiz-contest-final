> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 목적: 작업 6에서 처음 실패했던 시험 2개가 시험의 잘못인지 구현의 잘못인지 다시 확인함. 고치기 전 시험 코드(커밋 2731c8d의 `tests/db/attempts.test.ts`)를 임시 파일로 꺼내 지금 구현(커밋 bdd04f1, DB 적용 완료)에 그대로 돌리고, 같은 순서를 따라 하되 갱신의 오류와 보인 행의 주인을 출력하는 진단 시험(임시, 아래 1번 덩어리)을 돌림. 임시 파일 2개는 돌린 뒤 지웠고 커밋하지 않음.
## 1. 진단 시험 원문(임시 파일, 지움)
```ts
// 2026-12-13 02:21 KST (임시 진단 파일, 커밋하지 않고 지움)
import { afterAll, test } from 'vitest';
import { admin, asUser, deleteMadeContests, startedContest, userId } from './helpers';

afterAll(deleteMadeContests);

test('diag 2: 고치기 전 제출 시각 시험과 같은 순서, 갱신의 오류를 출력', async () => {
  const { contestId } = await startedContest(5);
  const player = await asUser('playerA');
  const before = await player.rpc('qz_contest_summary', { p_contest_id: contestId });
  const begun = await player.rpc('qz_start_attempt', { p_contest_id: contestId });
  const attemptId = begun.data as string;
  const during = await player.rpc('qz_contest_summary', { p_contest_id: contestId });

  // 고치기 전 시험이 한 갱신과 똑같다(제출 시각 = 이 PC의 지금).
  const clientIso = new Date().toISOString();
  const res = await admin()
    .from('qz_attempts')
    .update({ submitted_at: clientIso, score: 0, is_late: false })
    .eq('id', attemptId)
    .select('id, started_at, submitted_at');
  const { data: row } = await admin().from('qz_attempts').select('started_at, submitted_at, score').eq('id', attemptId).single();
  console.log(
    'DIAG-2 ' +
      JSON.stringify({
        my_state_before: before.data?.[0]?.my_state,
        my_state_during: during.data?.[0]?.my_state,
        client_submitted_at: clientIso,
        db_started_at: row?.started_at,
        client_minus_db_started_ms: new Date(clientIso).getTime() - new Date(row!.started_at).getTime(),
        update_status: res.status,
        update_error: res.error,
        update_rows: res.data?.length ?? 0,
        db_row_after: row,
      }),
  );

  // 시계 차이: 요청을 보내기 직전과 직후의 이 PC 시각 사이에 DB 시각이 들어오는지
  const t0 = Date.now();
  const s = await player.rpc('qz_contest_summary', { p_contest_id: contestId });
  const t1 = Date.now();
  const dbNow = new Date(s.data![0].db_now).getTime();
  console.log('DIAG-clock ' + JSON.stringify({ client_before_ms: t0, db_now_ms: dbNow, client_after_ms: t1, db_minus_client_midpoint_ms: dbNow - (t0 + t1) / 2 }));
});

test('diag 1: 고치기 전 항목 시험과 같은 순서, 보인 항목이 누구의 것인지 출력', async () => {
  const { contestId } = await startedContest(5);
  const a = await asUser('playerA');
  const b = await asUser('playerB');
  const attemptA = (await a.rpc('qz_start_attempt', { p_contest_id: contestId })).data as string;
  const attemptB = (await b.rpc('qz_start_attempt', { p_contest_id: contestId })).data as string;
  const items = await a.from('qz_attempt_items').select('attempt_id');
  const ids = [...new Set((items.data ?? []).map((i) => i.attempt_id as string))];
  const { data: owners } = await admin().from('qz_attempts').select('id, player_id, contest_id').in('id', ids);
  const idA = await userId('playerA');
  const idB = await userId('playerB');
  const label = (id: string) => (id === idA ? 'playerA' : id === idB ? 'playerB' : '다른 사람');
  console.log(
    'DIAG-1 ' +
      JSON.stringify({
        this_contest: contestId,
        attemptA,
        attemptB,
        visible_attempt_count: ids.length,
        visible_includes_attemptB: ids.includes(attemptB),
        visible: (owners ?? []).map((o) => ({ attempt: o.id, owner: label(o.player_id), same_contest: o.contest_id === contestId })),
      }),
  );
});
```
## 2. 고치기 전 시험 코드를 지금 구현에 그대로 실행
```
bdd04f1 feat: 응시 시작과 응시 문항 읽기 완료(005_attempts.sql 적용, 시험 25개 통과, 전체 204개), 증거와 사례 9 (작업 6)
$ git show 2731c8d:tests/db/attempts.test.ts > tests/db/tmp-before-fix.test.ts
$ npx vitest run tests/db/tmp-before-fix.test.ts
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 ❯ tests/db/tmp-before-fix.test.ts (25 tests | 2 failed) 15752ms
   ❯ reading (4)
     × player reads only own attempt rows and items 546ms
   ❯ qz_contest_summary (4)
     × player sees none, then in_progress, then submitted 733ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  tests/db/tmp-before-fix.test.ts > reading > player reads only own attempt rows and items
AssertionError: expected Set{ …(10) } to deeply equal Set{ 'c858311f-bd1f-4e09-84b7-fb5f98…' }
- Expected
+ Received
  Set {
+   "03306ae1-b4dc-45f6-8467-dd0a683382ca",
+   "04748ac7-760d-4bab-a1a2-c80500312b7a",
+   "31cd5bb3-b395-4822-808c-c95a136bee3b",
+   "5042a115-0977-4f33-83ad-e8a23ad7a937",
+   "7767505f-4b41-4f7b-9ce2-b4b23411d56a",
+   "9fae0fb1-2655-4eaf-9b04-e1b583ee7b8f",
+   "a4ed0dfd-af65-452e-89e6-bf9fb1edecba",
    "c858311f-bd1f-4e09-84b7-fb5f98cdbeff",
+   "dd6fea56-03c1-4453-893e-685b7bfa0314",
+   "fbd4a377-be1f-412e-ad38-c6110b866e51",
  }
 ❯ tests/db/tmp-before-fix.test.ts:255:66
    253|     expect(mine.data).toEqual([{ id: attemptA, player_id: await userId…
    254|     const items = await a.from('qz_attempt_items').select('attempt_id'…
    255|     expect(new Set((items.data ?? []).map((i) => i.attempt_id))).toEqu…
       |                                                                  ^
    256|   });
    257| });
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯
 FAIL  tests/db/tmp-before-fix.test.ts > qz_contest_summary > player sees none, then in_progress, then submitted
AssertionError: expected 'in_progress' to be 'submitted' // Object.is equality
Expected: "submitted"
Received: "in_progress"
 ❯ tests/db/tmp-before-fix.test.ts:327:28
    325|       .eq('id', attemptId);
    326|     const after = (await summary(player, contestId)).data![0];
    327|     expect(after.my_state).toBe('submitted');
       |                            ^
    328|   });
    329|
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯
 Test Files  1 failed (1)
      Tests  2 failed | 23 passed (25)
   Start at  02:17:01
   Duration  16.13s (tests 99%, import 1%)
```
## 3. 진단 시험 실행
```
bdd04f1 feat: 응시 시작과 응시 문항 읽기 완료(005_attempts.sql 적용, 시험 25개 통과, 전체 204개), 증거와 사례 9 (작업 6)
$ npx vitest run tests/db/tmp-diag.test.ts --silent=false
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
stdout | tests/db/tmp-diag.test.ts > diag 2: 고치기 전 제출 시각 시험과 같은 순서, 갱신의 오류를 출력
DIAG-2 {"my_state_before":"none","my_state_during":"in_progress","client_submitted_at":"2026-12-12T17:17:21.966Z","db_started_at":"2026-12-12T17:17:23.003908+00:00","client_minus_db_started_ms":-1037,"update_status":400,"update_error":{"code":"23514","details":"Failing row contains (d06e0786-9148-480d-ab1c-80fbeeef09a9, 85e97ae7-f18a-4c95-98f1-de683645d729, d111f4bc-16b2-48a5-bd97-1a1507b99d45, 2026-12-12 17:17:23.003908+00, 2026-12-12 17:17:21.966+00, 0, f, 0).","hint":null,"message":"new row for relation \"qz_attempts\" violates check constraint \"qz_attempts_submit_after_start\""},"update_rows":0,"db_row_after":{"started_at":"2026-12-12T17:17:23.003908+00:00","submitted_at":null,"score":null}}
stdout | tests/db/tmp-diag.test.ts > diag 2: 고치기 전 제출 시각 시험과 같은 순서, 갱신의 오류를 출력
DIAG-clock {"client_before_ms":1797095842026,"db_now_ms":1797095843130,"client_after_ms":1797095842059,"db_minus_client_midpoint_ms":1087.5}
stdout | tests/db/tmp-diag.test.ts > diag 1: 고치기 전 항목 시험과 같은 순서, 보인 항목이 누구의 것인지 출력
DIAG-1 {"this_contest":"b3eaaaf7-ea4a-4470-8917-a20bfcb97561","attemptA":"6b405d38-b707-4c5a-8dbe-79b6b245e8f2","attemptB":"e8cc4481-62de-4dca-b5c0-bca790f55f11","visible_attempt_count":2,"visible_includes_attemptB":false,"visible":[{"attempt":"d06e0786-9148-480d-ab1c-80fbeeef09a9","owner":"playerA","same_contest":false},{"attempt":"6b405d38-b707-4c5a-8dbe-79b6b245e8f2","owner":"playerA","same_contest":true}]}
 Test Files  1 passed (1)
      Tests  2 passed (2)
   Start at  02:17:20
   Duration  2.39s (tests 93%, import 6%, transform 1%)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
