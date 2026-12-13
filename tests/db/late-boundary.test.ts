// 2026-12-13 14:26 KST
// 지각 판정의 경계: 시작한 지 제한 시간(300초)이 지났는지로 is_late가 정해지는지 본다. 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
import { afterAll, expect, test } from 'vitest';
import { admin, asUser, deleteMadeContests, shiftAttempt, startedContest, type UserKey } from './helpers';

type Q = { question_id: string };

afterAll(deleteMadeContests);

async function join(contestId: string, who: UserKey) {
  const player = await asUser(who);
  const started = await player.rpc('qz_start_attempt', { p_contest_id: contestId });
  expect(started.error?.message ?? null).toBeNull();
  const attemptId = started.data as string;
  const read = await player.rpc('qz_attempt_questions', { p_attempt_id: attemptId });
  expect(read.error?.message ?? null).toBeNull();
  return { player, attemptId, qs: read.data as Q[] };
}

// 시작 시각을 secondsBack초 앞당긴 응시를 곧바로 제출하고 DB의 값을 돌려준다.
async function submitShifted(contestId: string, who: UserKey, secondsBack: number) {
  const { player, attemptId, qs } = await join(contestId, who);
  await shiftAttempt(attemptId, secondsBack);
  const res = await player.rpc('qz_submit', {
    p_attempt_id: attemptId,
    p_answers: qs.map((q) => ({ question_id: q.question_id, choice: 1 })),
  });
  expect(res.error?.message ?? null).toBeNull();
  const { data } = await admin()
    .from('qz_attempts')
    .select('started_at, submitted_at, is_late, score')
    .eq('id', attemptId)
    .single();
  const elapsedMs = new Date(data!.submitted_at).getTime() - new Date(data!.started_at).getTime();
  console.log(
    `LATE-BOUNDARY 앞당긴 초=${secondsBack} 돌아온 값=${JSON.stringify(res.data)} DB is_late=${data!.is_late} score=${data!.score} 시작부터 제출까지=${(elapsedMs / 1000).toFixed(3)}초`,
  );
  return { data: data!, rpc: res.data as { score: number; is_late: boolean }[], elapsedMs };
}

test('299 seconds after start is on time, 301 seconds is late', async () => {
  const { contestId } = await startedContest(5);
  const a = await submitShifted(contestId, 'playerA', 299);
  const b = await submitShifted(contestId, 'playerB', 301);
  // 299초 시험은 요청이 1초 넘게 걸리면 300초를 넘으므로, 걸린 시간이 300초 아래일 때만 제때여야 한다.
  expect(a.elapsedMs).toBeLessThan(300_000);
  expect(a.data.is_late).toBe(false);
  expect(a.data.score).toBe(5);
  expect(b.elapsedMs).toBeGreaterThan(300_000);
  expect(b.data.is_late).toBe(true);
  expect(b.data.score).toBe(0);
});
