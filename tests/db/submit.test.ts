// 2026-12-13 02:19 KST
// 작업 7: 제출, 지각, 점수, 내 답안, 화면 이탈, 응시 목록. 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
import { afterAll, describe, expect, test } from 'vitest';
import {
  admin,
  anonClient,
  asUser,
  deleteMadeContests,
  expectBlocked,
  expectDenied,
  shiftAttempt,
  shiftContest,
  startedContest,
  type UserKey,
} from './helpers';

type Client = Awaited<ReturnType<typeof asUser>>;
type Q = { position: number; question_id: string; body: string; choices: { no: number; text: string }[] };
type Answer = { question_id: string; choice: number };

const submit = (c: Client, attemptId: string, answers: unknown) =>
  c.rpc('qz_submit', { p_attempt_id: attemptId, p_answers: answers });
const myResult = (c: Client, contestId: string) => c.rpc('qz_my_result', { p_contest_id: contestId });
const recordLeave = (c: Client, attemptId: string) => c.rpc('qz_record_leave', { p_attempt_id: attemptId });
const attemptList = (c: Client, contestId: string) => c.rpc('qz_attempt_list', { p_contest_id: contestId });

// 응시를 시작하고 문항을 읽어 둔다. 시험 문항의 정답은 모두 1번이다(helpers의 addQuestions).
async function play(n = 5, who: UserKey = 'playerA') {
  const { contestId } = await startedContest(n);
  return { contestId, ...(await join(contestId, who)) };
}

async function join(contestId: string, who: UserKey) {
  const player = await asUser(who);
  const started = await player.rpc('qz_start_attempt', { p_contest_id: contestId });
  expect(started.error?.message ?? null).toBeNull();
  const attemptId = started.data as string;
  const read = await player.rpc('qz_attempt_questions', { p_attempt_id: attemptId });
  expect(read.error?.message ?? null).toBeNull();
  return { player, attemptId, qs: read.data as Q[] };
}

// 앞의 right개는 맞는 답(1번), 나머지는 틀린 답(2번)으로 만든다.
function answers(qs: Q[], right: number): Answer[] {
  return qs.map((q, i) => ({ question_id: q.question_id, choice: i < right ? 1 : 2 }));
}

async function attemptRow(id: string) {
  const { data } = await admin().from('qz_attempts').select('score, is_late, submitted_at, leave_count').eq('id', id).single();
  return data!;
}

async function responseCount(id: string) {
  const { count } = await admin().from('qz_responses').select('*', { count: 'exact', head: true }).eq('attempt_id', id);
  return count;
}

afterAll(deleteMadeContests);

describe('submit scoring', () => {
  test('on-time submit scores correct answers', async () => {
    const { player, attemptId, qs } = await play(5);
    const { data, error } = await submit(player, attemptId, answers(qs, 3));
    expect(error?.message ?? null).toBeNull();
    expect(data).toEqual([{ score: 3, is_late: false }]);
    const row = await attemptRow(attemptId);
    expect(row.score).toBe(3);
    expect(row.is_late).toBe(false);
    expect(row.submitted_at).not.toBeNull();
    expect(await responseCount(attemptId)).toBe(5);
  });

  test('partial answers count unanswered as wrong', async () => {
    const { player, attemptId, qs } = await play(5);
    const { data, error } = await submit(player, attemptId, answers(qs, 2).slice(0, 2));
    expect(error?.message ?? null).toBeNull();
    expect(data).toEqual([{ score: 2, is_late: false }]);
    expect(await responseCount(attemptId)).toBe(2);
  });

  test('an empty answer list is accepted and scores 0', async () => {
    const { player, attemptId } = await play(5);
    const { data, error } = await submit(player, attemptId, []);
    expect(error?.message ?? null).toBeNull();
    expect(data).toEqual([{ score: 0, is_late: false }]);
  });

  test('answers use the number before shuffling, not the position on screen', async () => {
    const { player, attemptId, qs } = await play(5);
    // 화면에서 첫 번째로 보이는 선택지가 정답이 아닐 수 있다. 정답은 섞기 전 번호 1이다.
    const picks: Answer[] = qs.map((q) => ({ question_id: q.question_id, choice: q.choices.find((c) => c.no === 1)!.no }));
    const { data } = await submit(player, attemptId, picks);
    expect(data).toEqual([{ score: 5, is_late: false }]);
  });
});

describe('submit time limit', () => {
  test('late submit is accepted with score 0', async () => {
    const { player, attemptId, qs } = await play(5);
    await shiftAttempt(attemptId, 315);
    const { data, error } = await submit(player, attemptId, answers(qs, 5));
    expect(error?.message ?? null).toBeNull();
    expect(data).toEqual([{ score: 0, is_late: true }]);
    const row = await attemptRow(attemptId);
    expect(row.score).toBe(0);
    expect(row.is_late).toBe(true);
    expect(await responseCount(attemptId)).toBe(5);
  });

  test('a submit shortly before the limit is on time and shortly after is late', async () => {
    const early = await play(5);
    await shiftAttempt(early.attemptId, 290);
    expect((await submit(early.player, early.attemptId, answers(early.qs, 5))).data).toEqual([{ score: 5, is_late: false }]);
    const late = await play(5);
    await shiftAttempt(late.attemptId, 305);
    expect((await submit(late.player, late.attemptId, answers(late.qs, 5))).data).toEqual([{ score: 0, is_late: true }]);
  });

  test('submit after contest end but within 5 minutes is on time', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    await shiftContest(contestId, 31);
    const { data: c } = await admin().from('qz_contests').select('ends_at').eq('id', contestId).single();
    expect(new Date(c!.ends_at).getTime()).toBeLessThan(Date.now());
    expect((await submit(player, attemptId, answers(qs, 4))).data).toEqual([{ score: 4, is_late: false }]);
  });
});

describe('submit rules', () => {
  test('second submit is blocked and responses unchanged', async () => {
    const { player, attemptId, qs } = await play(5);
    await submit(player, attemptId, answers(qs, 3));
    const before = await admin().from('qz_responses').select('question_id, choice').eq('attempt_id', attemptId).order('question_id');
    await expectBlocked(submit(player, attemptId, answers(qs, 5)), '이미 제출했습니다');
    const after = await admin().from('qz_responses').select('question_id, choice').eq('attempt_id', attemptId).order('question_id');
    expect(after.data).toEqual(before.data);
    expect((await attemptRow(attemptId)).score).toBe(3);
  });

  test('two submits at once record one result', async () => {
    const { player, attemptId, qs } = await play(5);
    const r = await Promise.all([submit(player, attemptId, answers(qs, 4)), submit(player, attemptId, answers(qs, 4))]);
    expect(r.filter((x) => !x.error)).toHaveLength(1);
    expect(r.find((x) => x.error)!.error!.message).toContain('QZ_BLOCKED');
    expect(await responseCount(attemptId)).toBe(5);
  });

  test('foreign question, choice 0 or 5, duplicate question are blocked', async () => {
    const { player, attemptId, qs } = await play(5);
    const other = await play(5, 'playerB');
    const ok = answers(qs, 5);
    const bad: [string, unknown][] = [
      ['foreign question', [...ok.slice(0, 4), { question_id: other.qs[0].question_id, choice: 1 }]],
      ['unknown question', [{ question_id: crypto.randomUUID(), choice: 1 }]],
      ['choice 0', [{ ...ok[0], choice: 0 }]],
      ['choice 5', [{ ...ok[0], choice: 5 }]],
      ['choice 1.5', [{ ...ok[0], choice: 1.5 }]],
      ['choice as text', [{ ...ok[0], choice: '1' }]],
      ['choice missing', [{ question_id: ok[0].question_id }]],
      ['duplicate question', [ok[0], { ...ok[0], choice: 2 }]],
      ['question id is not a uuid', [{ question_id: 'abc', choice: 1 }]],
      ['not an array', { question_id: ok[0].question_id, choice: 1 }],
      ['null', null],
      ['array of non-objects', [1, 2]],
    ];
    for (const [name, payload] of bad) {
      const { error } = await submit(player, attemptId, payload);
      expect(error?.message ?? `(${name}: 오류 없음)`).toContain('QZ_BLOCKED');
    }
    // 한 번도 받아들여지지 않았으므로 아직 제출 전이고, 올바른 답은 그대로 받는다.
    expect((await attemptRow(attemptId)).submitted_at).toBeNull();
    expect(await responseCount(attemptId)).toBe(0);
    expect((await submit(player, attemptId, ok)).data).toEqual([{ score: 5, is_late: false }]);
  });

  test('other player cannot submit my attempt', async () => {
    const { attemptId, qs } = await play(5);
    await expectBlocked(submit(await asUser('playerB'), attemptId, answers(qs, 5)), '내 응시');
    await expectBlocked(submit(await asUser('setterA'), attemptId, answers(qs, 5)), '내 응시');
    await expectDenied(submit(anonClient(), attemptId, answers(qs, 5)));
    await expectBlocked(submit(await asUser('playerA'), crypto.randomUUID(), []), '내 응시');
    expect((await attemptRow(attemptId)).submitted_at).toBeNull();
  });

  test('direct update of score, started_at, submitted_at, responses is denied', async () => {
    const { player, attemptId, qs } = await play(5);
    const upd = await player
      .from('qz_attempts')
      .update({ score: 5, is_late: false, started_at: new Date(Date.now() - 1000).toISOString(), submitted_at: new Date().toISOString() })
      .eq('id', attemptId)
      .select();
    expect(upd.error !== null || (upd.data ?? []).length === 0).toBe(true);
    const ins = await player.from('qz_responses').insert({ attempt_id: attemptId, question_id: qs[0].question_id, choice: 1 });
    expect(ins.error).not.toBeNull();
    expect((await attemptRow(attemptId)).score).toBeNull();
    expect(await responseCount(attemptId)).toBe(0);

    await submit(player, attemptId, answers(qs, 2));
    const updResp = await player.from('qz_responses').update({ choice: 1 }).eq('attempt_id', attemptId).select();
    expect(updResp.error !== null || (updResp.data ?? []).length === 0).toBe(true);
    const delResp = await player.from('qz_responses').delete().eq('attempt_id', attemptId).select();
    expect(delResp.error !== null || (delResp.data ?? []).length === 0).toBe(true);
    const { data } = await admin().from('qz_responses').select('choice').eq('attempt_id', attemptId).order('question_id');
    expect(data).toHaveLength(5);
    expect((await attemptRow(attemptId)).score).toBe(2);
  });
});

describe('my result and reveal', () => {
  test('my_result hides correct answers before reveal', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    await expectDenied(myResult(player, contestId)); // 제출 전에는 결과가 없다
    await submit(player, attemptId, answers(qs, 3));
    const { data, error } = await myResult(player, contestId);
    expect(error?.message ?? null).toBeNull();
    expect(data).toHaveLength(5);
    expect(data!.map((r: { position: number }) => r.position)).toEqual([1, 2, 3, 4, 5]);
    for (const r of data!) {
      expect(r.revealed).toBe(false);
      expect(r.correct_choice_text).toBeNull();
      expect(r.score).toBe(3);
      expect(r.is_late).toBe(false);
      expect(typeof r.elapsed).toBe('number');
      expect(r.my_choice_text).not.toBeNull();
    }
    expect(Object.keys(data![0]).sort()).toEqual(
      ['body', 'correct_choice_text', 'elapsed', 'is_late', 'my_choice_text', 'position', 'revealed', 'score'].sort(),
    );
  });

  test('still hidden right after the contest ends, before ends_at + 5 minutes', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    await submit(player, attemptId, answers(qs, 5));
    await shiftContest(contestId, 31); // 종료는 2분 전, 공개는 3분 뒤
    const { data } = await myResult(player, contestId);
    expect(data!.every((r: { revealed: boolean; correct_choice_text: string | null }) => !r.revealed && r.correct_choice_text === null)).toBe(true);
  });

  test('my_result shows correct answers after reveal', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    await submit(player, attemptId, answers(qs, 3));
    await shiftContest(contestId, 40); // 공개 시각이 지났다
    const { data } = await myResult(player, contestId);
    expect(data).toHaveLength(5);
    for (const r of data!) {
      expect(r.revealed).toBe(true);
      // 시험 문항 k의 정답(1번)은 `가{k-1}`이다.
      const k = Number(String(r.body).replace('시험 문항 ', ''));
      expect(r.correct_choice_text).toBe(`가${k - 1}`);
    }
    // 앞 3개는 맞게(1번), 뒤 2개는 틀리게(2번) 골랐다.
    const byBody = (k: number) => data!.find((r: { body: string }) => r.body === `시험 문항 ${k}`)!;
    const picked = qs.map((q, i) => ({ body: q.body, right: i < 3 }));
    for (const p of picked) {
      const k = Number(p.body.replace('시험 문항 ', ''));
      const row = byBody(k);
      expect(row.my_choice_text === row.correct_choice_text).toBe(p.right);
    }
  });

  test('unanswered questions show no chosen text', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    await submit(player, attemptId, answers(qs, 5).slice(0, 2));
    const { data } = await myResult(player, contestId);
    expect(data!.filter((r: { my_choice_text: string | null }) => r.my_choice_text === null)).toHaveLength(3);
  });

  test('a late attempt still sees its own result, with score 0', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    await shiftAttempt(attemptId, 315);
    await submit(player, attemptId, answers(qs, 5));
    const { data } = await myResult(player, contestId);
    expect(data!.every((r: { score: number; is_late: boolean }) => r.score === 0 && r.is_late)).toBe(true);
  });

  test('other players attempts and responses stay hidden after reveal', async () => {
    const { contestId, player: a, attemptId: attemptA, qs: qsA } = await play(5, 'playerA');
    const { player: b, attemptId: attemptB, qs: qsB } = await join(contestId, 'playerB');
    await submit(a, attemptA, answers(qsA, 5));
    await submit(b, attemptB, answers(qsB, 1));
    await shiftContest(contestId, 40);

    const attempts = await b.from('qz_attempts').select('id').eq('contest_id', contestId);
    expect(attempts.data).toEqual([{ id: attemptB }]);
    const resp = await b.from('qz_responses').select('attempt_id').in('attempt_id', [attemptA, attemptB]);
    expect(new Set((resp.data ?? []).map((r) => r.attempt_id))).toEqual(new Set([attemptB]));
    const mine = await myResult(b, contestId);
    expect(mine.data!.every((r: { score: number }) => r.score === 1)).toBe(true);
    await expectDenied(myResult(anonClient(), contestId));
    await expectDenied(myResult(await asUser('playerC'), contestId));
  });
});

describe('leave count', () => {
  test('leave count increments by one only for own unsubmitted attempt', async () => {
    const { player, attemptId, qs } = await play(5);
    expect((await recordLeave(player, attemptId)).data).toBe(1);
    expect((await recordLeave(player, attemptId)).data).toBe(2);
    expect((await attemptRow(attemptId)).leave_count).toBe(2);

    await expectBlocked(recordLeave(await asUser('playerB'), attemptId), '내 응시');
    await expectBlocked(recordLeave(await asUser('setterA'), attemptId), '내 응시');
    await expectDenied(recordLeave(anonClient(), attemptId));
    await expectBlocked(recordLeave(player, crypto.randomUUID()), '내 응시');
    expect((await attemptRow(attemptId)).leave_count).toBe(2);

    await submit(player, attemptId, answers(qs, 5));
    await expectBlocked(recordLeave(player, attemptId), '내 응시');
    expect((await attemptRow(attemptId)).leave_count).toBe(2);
  });

  test('concurrent leaves are all counted', async () => {
    const { player, attemptId } = await play(5);
    const r = await Promise.all([recordLeave(player, attemptId), recordLeave(player, attemptId), recordLeave(player, attemptId)]);
    expect(r.every((x) => !x.error)).toBe(true);
    expect(r.map((x) => x.data as number).sort()).toEqual([1, 2, 3]);
  });

  test('questions read shows the leave count', async () => {
    const { player, attemptId } = await play(5);
    await recordLeave(player, attemptId);
    const { data } = await player.rpc('qz_attempt_questions', { p_attempt_id: attemptId });
    expect(data![0].leave_count).toBe(1);
  });

  test('setter sees leave_count in attempt_list; others cannot', async () => {
    const { contestId, player, attemptId, qs } = await play(5);
    const b = await join(contestId, 'playerB');
    await recordLeave(player, attemptId);
    await recordLeave(player, attemptId);
    await submit(b.player, b.attemptId, answers(b.qs, 2));

    const setter = await asUser('setterA');
    const { data, error } = await attemptList(setter, contestId);
    expect(error?.message ?? null).toBeNull();
    expect(data).toHaveLength(2);
    expect(Object.keys(data![0]).sort()).toEqual(
      ['display_name', 'is_late', 'leave_count', 'score', 'started_at', 'submitted_at'].sort(),
    );
    const a = data!.find((r: { display_name: string }) => r.display_name === '시험응시자A');
    expect(a.leave_count).toBe(2);
    expect(a.submitted_at).toBeNull();
    expect(a.score).toBeNull();
    const bRow = data!.find((r: { display_name: string }) => r.display_name === '시험응시자B');
    expect(bRow.score).toBe(2);
    expect(bRow.submitted_at).not.toBeNull();
    expect(JSON.stringify(data)).not.toContain('@');

    await expectBlocked(attemptList(await asUser('setterB'), contestId), '출제자만');
    await expectBlocked(attemptList(player, contestId), '출제자만');
    await expectDenied(attemptList(anonClient(), contestId));
    void qs;
  });
});
