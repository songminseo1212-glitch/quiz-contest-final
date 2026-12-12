// 2026-12-13 02:20 KST
// 작업 7: 순위표(제한 시간 안에 낸 응시만, 같은 순위는 1, 1, 3). 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
import { afterAll, describe, expect, test } from 'vitest';
import { admin, anonClient, asUser, deleteMadeContests, shiftAttempt, startedContest, type UserKey } from './helpers';

type Client = Awaited<ReturnType<typeof asUser>>;
type Q = { question_id: string };
type Board = { rank: number; display_name: string; score: number; elapsed: number }[];

const board = async (c: Client, contestId: string): Promise<Board> => {
  const { data, error } = await c.rpc('qz_leaderboard', { p_contest_id: contestId });
  expect(error?.message ?? null).toBeNull();
  return data as Board;
};

// 응시를 시작하고, 앞의 right개를 맞게 답해 낸다. submit이 거짓이면 시작만 한다.
async function entry(contestId: string, who: UserKey, right: number, submit = true) {
  const player = await asUser(who);
  const started = await player.rpc('qz_start_attempt', { p_contest_id: contestId });
  expect(started.error?.message ?? null).toBeNull();
  const attemptId = started.data as string;
  if (submit) {
    const qs = (await player.rpc('qz_attempt_questions', { p_attempt_id: attemptId })).data as Q[];
    const answers = qs.map((q, i) => ({ question_id: q.question_id, choice: i < right ? 1 : 2 }));
    const r = await player.rpc('qz_submit', { p_attempt_id: attemptId, p_answers: answers });
    expect(r.error?.message ?? null).toBeNull();
  }
  return attemptId;
}

// 걸린 시간을 정한다(admin 전용). 시작 시각은 10분 전, 제출 시각은 거기에 elapsedSeconds를 더한 값이다.
async function setElapsed(attemptId: string, elapsedSeconds: number) {
  const started = Date.now() - 10 * 60_000;
  const { error } = await admin()
    .from('qz_attempts')
    .update({
      started_at: new Date(started).toISOString(),
      submitted_at: new Date(started + elapsedSeconds * 1000).toISOString(),
    })
    .eq('id', attemptId);
  expect(error?.message ?? null).toBeNull();
}

afterAll(deleteMadeContests);

describe('leaderboard', () => {
  test('excludes late and unsubmitted attempts', async () => {
    const { contestId } = await startedContest(5);
    await entry(contestId, 'playerA', 4);
    const late = await entry(contestId, 'playerB', 0, false);
    await shiftAttempt(late, 315);
    const lateQs = (await (await asUser('playerB')).rpc('qz_attempt_questions', { p_attempt_id: late })).data as Q[];
    await (await asUser('playerB')).rpc('qz_submit', {
      p_attempt_id: late,
      p_answers: lateQs.map((q) => ({ question_id: q.question_id, choice: 1 })),
    });
    await entry(contestId, 'playerC', 0, false); // 시작만 하고 내지 않음

    const rows = await board(anonClient(), contestId);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ rank: 1, display_name: '시험응시자A', score: 4 });
  });

  test('is empty when nobody has submitted', async () => {
    const { contestId } = await startedContest(5);
    expect(await board(anonClient(), contestId)).toEqual([]);
  });

  test('ranks ties as 1, 1, 3', async () => {
    const { contestId } = await startedContest(5);
    const a = await entry(contestId, 'playerA', 3);
    const b = await entry(contestId, 'playerB', 3);
    const c = await entry(contestId, 'playerC', 3);
    await setElapsed(a, 60);
    await setElapsed(b, 60);
    await setElapsed(c, 90);
    const rows = await board(anonClient(), contestId);
    expect(rows.map((r) => r.rank)).toEqual([1, 1, 3]);
    expect(rows.map((r) => r.elapsed)).toEqual([60, 60, 90]);
    expect(rows.map((r) => r.display_name).slice(0, 2).sort()).toEqual(['시험응시자A', '시험응시자B']);
    expect(rows[2].display_name).toBe('시험응시자C');
  });

  test('higher score beats faster time', async () => {
    const { contestId } = await startedContest(5);
    const slow = await entry(contestId, 'playerA', 5);
    const fast = await entry(contestId, 'playerB', 3);
    await setElapsed(slow, 250);
    await setElapsed(fast, 10);
    const rows = await board(anonClient(), contestId);
    expect(rows.map((r) => [r.rank, r.display_name, r.score])).toEqual([
      [1, '시험응시자A', 5],
      [2, '시험응시자B', 3],
    ]);
  });

  test('same score, shorter time wins', async () => {
    const { contestId } = await startedContest(5);
    const slow = await entry(contestId, 'playerA', 2);
    const fast = await entry(contestId, 'playerB', 2);
    await setElapsed(slow, 120);
    await setElapsed(fast, 80);
    const rows = await board(anonClient(), contestId);
    expect(rows.map((r) => [r.rank, r.display_name])).toEqual([
      [1, '시험응시자B'],
      [2, '시험응시자A'],
    ]);
  });

  test('elapsed is floored seconds', async () => {
    const { contestId } = await startedContest(5);
    const a = await entry(contestId, 'playerA', 1);
    const b = await entry(contestId, 'playerB', 1);
    await setElapsed(a, 60.9);
    await setElapsed(b, 61.0);
    const rows = await board(anonClient(), contestId);
    // 60.9초는 60으로 버려 지고 61.0초와 다르다. 60.9가 앞선다.
    expect(rows.map((r) => [r.rank, r.elapsed])).toEqual([
      [1, 60],
      [2, 61],
    ]);
  });

  test('seconds that floor to the same value rank the same', async () => {
    const { contestId } = await startedContest(5);
    const a = await entry(contestId, 'playerA', 1);
    const b = await entry(contestId, 'playerB', 1);
    await setElapsed(a, 60.1);
    await setElapsed(b, 60.9);
    const rows = await board(anonClient(), contestId);
    expect(rows.map((r) => [r.rank, r.elapsed])).toEqual([
      [1, 60],
      [1, 60],
    ]);
  });

  test('anon can read leaderboard and response has no email or user_id', async () => {
    const { contestId } = await startedContest(5);
    await entry(contestId, 'playerA', 2);
    const { data, error } = await anonClient().rpc('qz_leaderboard', { p_contest_id: contestId });
    expect(error?.message ?? null).toBeNull();
    expect(data).toHaveLength(1);
    expect(Object.keys(data![0]).sort()).toEqual(['display_name', 'elapsed', 'rank', 'score']);
    expect(JSON.stringify(data)).not.toContain('@');
    expect(JSON.stringify(data)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-/);
  });

  test('a player and a setter see the same leaderboard', async () => {
    const { contestId } = await startedContest(5);
    await entry(contestId, 'playerA', 2);
    const fromAnon = await board(anonClient(), contestId);
    expect(await board(await asUser('playerB'), contestId)).toEqual(fromAnon);
    expect(await board(await asUser('setterA'), contestId)).toEqual(fromAnon);
  });

  test('unknown contest returns an empty list', async () => {
    expect(await board(anonClient(), crypto.randomUUID())).toEqual([]);
  });
});
