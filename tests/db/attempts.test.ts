// 2026-12-13 02:08 KST
// 작업 6: 응시 시작과 응시 문항 읽기. 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
import { afterAll, describe, expect, test } from 'vitest';
import {
  addQuestions,
  admin,
  anonClient,
  asUser,
  deleteMadeContests,
  expectBlocked,
  expectDenied,
  makeContest,
  shiftAttempt,
  shiftContest,
  startedContest,
  userId,
} from './helpers';

type Client = Awaited<ReturnType<typeof asUser>>;
type Row = {
  position: number;
  question_id: string;
  body: string;
  choices: { no: number; text: string }[];
  started_at: string;
  deadline: string;
  submitted: boolean;
  leave_count: number;
  db_now: string;
};

const start = (c: Client, contestId: string) => c.rpc('qz_start_attempt', { p_contest_id: contestId });
const readQuestions = (c: Client, attemptId: string) => c.rpc('qz_attempt_questions', { p_attempt_id: attemptId });
const summary = (c: Client, contestId: string) => c.rpc('qz_contest_summary', { p_contest_id: contestId });

async function begin(c: Client, contestId: string): Promise<string> {
  const { data, error } = await start(c, contestId);
  expect(error?.message ?? null).toBeNull();
  return data as string;
}

async function rows(c: Client, attemptId: string): Promise<Row[]> {
  const { data, error } = await readQuestions(c, attemptId);
  expect(error?.message ?? null).toBeNull();
  return data as Row[];
}

// 섞인 순서를 한 줄로 만들어 비교한다.
const orderOf = (rs: Row[]) => rs.map((r) => `${r.question_id}:${r.choices.map((c) => c.no).join('')}`).join('|');

afterAll(deleteMadeContests);

describe('start', () => {
  test('player starts once and gets all approved questions', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    const attemptId = await begin(player, contestId);

    const rs = await rows(player, attemptId);
    expect(rs).toHaveLength(5);
    expect(rs.map((r) => r.position)).toEqual([1, 2, 3, 4, 5]);
    for (const r of rs) {
      expect(r.choices).toHaveLength(4);
      expect(r.choices.map((c) => c.no).sort()).toEqual([1, 2, 3, 4]);
      expect(Object.keys(r).some((k) => k.includes('correct'))).toBe(false);
      expect(r.submitted).toBe(false);
      expect(r.leave_count).toBe(0);
      expect(typeof r.db_now).toBe('string');
    }
    // 선택지 글자는 섞기 전 번호와 맞는다: 시험 문항 i의 선택지 1~4는 가i, 나i, 다i, 라i
    for (const r of rs) {
      const i = r.body.replace('시험 문항 ', '');
      const first = ['가', '나', '다', '라'];
      for (const c of r.choices) expect(c.text).toBe(`${first[c.no - 1]}${Number(i) - 1}`);
    }
    // 마감 시각은 시작 시각 + 5분이다.
    expect(new Date(rs[0].deadline).getTime() - new Date(rs[0].started_at).getTime()).toBe(5 * 60_000);

    const { data: approvedRows } = await admin()
      .from('qz_questions')
      .select('id')
      .eq('contest_id', contestId)
      .eq('approved', true);
    expect(new Set(rs.map((r) => r.question_id))).toEqual(new Set(approvedRows!.map((q) => q.id as string)));
  });

  test('order is stored: repeated reads return the same order', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    const attemptId = await begin(player, contestId);
    const first = await rows(player, attemptId);
    const second = await rows(player, attemptId);
    expect(orderOf(second)).toBe(orderOf(first));
    const { count } = await admin()
      .from('qz_attempt_items')
      .select('*', { count: 'exact', head: true })
      .eq('attempt_id', attemptId);
    expect(count).toBe(5);
  });

  test('different players get different orders', async () => {
    const { contestId } = await startedContest(8);
    const a = await rows(await asUser('playerA'), await begin(await asUser('playerA'), contestId));
    const b = await rows(await asUser('playerB'), await begin(await asUser('playerB'), contestId));
    expect(orderOf(a)).not.toBe(orderOf(b));
    expect(new Set(a.map((r) => r.question_id))).toEqual(new Set(b.map((r) => r.question_id)));
  });

  test('second start is blocked even before submit', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    await begin(player, contestId);
    await expectBlocked(start(player, contestId), '이미 응시했습니다');
  });

  test('concurrent starts create one attempt', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerB');
    const r = await Promise.all([start(player, contestId), start(player, contestId)]);
    expect(r.filter((x) => !x.error)).toHaveLength(1);
    const failed = r.find((x) => x.error)!;
    expect(failed.error!.message).toContain('QZ_BLOCKED');
    const { count } = await admin()
      .from('qz_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('contest_id', contestId);
    expect(count).toBe(1);
  });
});

describe('time and question count', () => {
  test('blocked before start', async () => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    await addQuestions(setter, contestId, 5, { approve: true });
    await expectBlocked(start(await asUser('playerA'), contestId), '시작하지 않은 대회');
  });

  test('blocked after end', async () => {
    const { contestId } = await startedContest(5);
    await shiftContest(contestId, 45);
    await expectBlocked(start(await asUser('playerA'), contestId), '끝난 대회');
  });

  test('blocked for an unknown contest', async () => {
    await expectBlocked(start(await asUser('playerA'), crypto.randomUUID()), '대회를 찾을 수 없습니다');
  });

  test.each([4, 21])(
    'blocked with %i approved questions',
    async (n) => {
      const { contestId } = await startedContest(n);
      await expectBlocked(start(await asUser('playerA'), contestId), '5개에서 20개');
    },
    90_000,
  );

  test(
    'allowed with 20 approved questions',
    async () => {
      const { contestId } = await startedContest(20);
      const player = await asUser('playerA');
      const attemptId = await begin(player, contestId);
      expect(await rows(player, attemptId)).toHaveLength(20);
    },
    90_000,
  );

  test('unapproved drafts are not counted or given', async () => {
    const setter = await asUser('setterA');
    const contestId = await makeContest(setter);
    await addQuestions(setter, contestId, 5, { approve: true });
    // 초안 1개를 더한다(자료의 문장 하나를 근거로 씀). 승인하지 않는다.
    const { error } = await setter.rpc('qz_save_question', {
      p_contest_id: contestId,
      p_id: null,
      p_body: '시험 초안',
      p_choices: ['가', '나', '다', '라'],
      p_correct_choice: 1,
      p_criterion: '',
      p_evidence: '시험 근거 문장 1번입니다.',
      p_evidence_source: '시험 자료',
      p_origin: 'manual',
    });
    expect(error).toBeNull();
    await shiftContest(contestId, 11);
    const player = await asUser('playerA');
    const rs = await rows(player, await begin(player, contestId));
    expect(rs).toHaveLength(5);
    expect(rs.some((r) => r.body === '시험 초안')).toBe(false);
  });

  test('questions can still be read after the time limit and after the contest ended', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    const attemptId = await begin(player, contestId);
    await shiftAttempt(attemptId, 10 * 60);
    await shiftContest(contestId, 60);
    const rs = await rows(player, attemptId);
    expect(rs).toHaveLength(5);
    expect(new Date(rs[0].deadline).getTime()).toBeLessThan(new Date(rs[0].db_now).getTime());
    expect(rs[0].submitted).toBe(false);
  });
});

describe('who can start', () => {
  test('setter cannot start any attempt', async () => {
    const { contestId } = await startedContest(5);
    await expectBlocked(start(await asUser('setterA'), contestId), '응시자만');
    await expectBlocked(start(await asUser('setterB'), contestId), '응시자만');
  });

  test('norole and anon cannot start', async () => {
    const { contestId } = await startedContest(5);
    await expectBlocked(start(await asUser('norole'), contestId), '응시자만');
    await expectDenied(start(anonClient(), contestId));
    const { count } = await admin()
      .from('qz_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('contest_id', contestId);
    expect(count).toBe(0);
  });
});

describe('reading', () => {
  test('other player cannot read my attempt questions', async () => {
    const { contestId } = await startedContest(5);
    const attemptId = await begin(await asUser('playerA'), contestId);
    await expectDenied(readQuestions(await asUser('playerB'), attemptId));
    await expectDenied(readQuestions(await asUser('setterA'), attemptId));
    await expectDenied(readQuestions(anonClient(), attemptId));
  });

  test('unknown attempt returns nothing', async () => {
    await expectDenied(readQuestions(await asUser('playerA'), crypto.randomUUID()));
  });

  test('player cannot read qz_questions or qz_sources directly during attempt', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    await begin(player, contestId);
    await expectDenied(player.from('qz_questions').select('*').eq('contest_id', contestId));
    await expectDenied(player.from('qz_sources').select('*').eq('contest_id', contestId));
  });

  test('player reads only own attempt rows and items', async () => {
    const { contestId } = await startedContest(5);
    const a = await asUser('playerA');
    const b = await asUser('playerB');
    const attemptA = await begin(a, contestId);
    const attemptB = await begin(b, contestId);
    const mine = await a.from('qz_attempts').select('id, player_id').eq('contest_id', contestId);
    expect(mine.data).toEqual([{ id: attemptA, player_id: await userId('playerA') }]);
    // 이 파일의 다른 시험에서 만든 playerA의 응시도 보일 수 있으므로, 이 대회의 두 응시만 본다.
    const items = await a.from('qz_attempt_items').select('attempt_id').in('attempt_id', [attemptA, attemptB]);
    expect(new Set((items.data ?? []).map((i) => i.attempt_id))).toEqual(new Set([attemptA]));
    expect(items.data).toHaveLength(5);
  });
});

describe('direct writes are denied', () => {
  test('direct insert into qz_attempts is denied', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerC');
    const { error } = await player
      .from('qz_attempts')
      .insert({ contest_id: contestId, player_id: await userId('playerC') });
    expect(error).not.toBeNull();
    const { count } = await admin()
      .from('qz_attempts')
      .select('*', { count: 'exact', head: true })
      .eq('contest_id', contestId);
    expect(count).toBe(0);
  });

  test('direct update and delete of own attempt and items are denied', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    const attemptId = await begin(player, contestId);
    const upd = await player.from('qz_attempts').update({ score: 99, is_late: false, submitted_at: new Date().toISOString() }).eq('id', attemptId).select();
    expect(upd.error !== null || (upd.data ?? []).length === 0).toBe(true);
    const del = await player.from('qz_attempts').delete().eq('id', attemptId).select();
    expect(del.error !== null || (del.data ?? []).length === 0).toBe(true);
    const delItems = await player.from('qz_attempt_items').delete().eq('attempt_id', attemptId).select();
    expect(delItems.error !== null || (delItems.data ?? []).length === 0).toBe(true);
    const { data } = await admin().from('qz_attempts').select('score, submitted_at').eq('id', attemptId).single();
    expect(data).toEqual({ score: null, submitted_at: null });
    const { count } = await admin()
      .from('qz_attempt_items')
      .select('*', { count: 'exact', head: true })
      .eq('attempt_id', attemptId);
    expect(count).toBe(5);
  });
});

describe('qz_contest_summary', () => {
  test('anon sees the title, times and approved count, and no own state', async () => {
    const { contestId } = await startedContest(5);
    const { data, error } = await summary(anonClient(), contestId);
    expect(error?.message ?? null).toBeNull();
    expect(data).toHaveLength(1);
    const s = data![0];
    expect(s.title).toMatch(/^\[시험\] 대회 /);
    expect(s.approved_count).toBe(5);
    expect(s.my_attempt_id).toBeNull();
    expect(s.my_state).toBeNull();
    expect(Math.abs(new Date(s.db_now).getTime() - Date.now())).toBeLessThan(60_000);
    expect(new Date(s.starts_at).getTime()).toBeLessThan(new Date(s.db_now).getTime());
  });

  test('player sees none, then in_progress, then submitted', async () => {
    const { contestId } = await startedContest(5);
    const player = await asUser('playerA');
    const before = (await summary(player, contestId)).data![0];
    expect(before.my_state).toBe('none');
    expect(before.my_attempt_id).toBeNull();

    const attemptId = await begin(player, contestId);
    const during = (await summary(player, contestId)).data![0];
    expect(during.my_state).toBe('in_progress');
    expect(during.my_attempt_id).toBe(attemptId);

    // 제출은 작업 7에서 만든다. 여기서는 admin으로 제출한 것으로 만들어 상태 글만 본다.
    // 제출 시각은 시작 시각 이후여야 하는 제약이 있고, 이 PC의 시계는 DB와 조금 다를 수 있으므로 DB의 시작 시각에서 잰다.
    const { data: row } = await admin().from('qz_attempts').select('started_at').eq('id', attemptId).single();
    const submittedAt = new Date(new Date(row!.started_at).getTime() + 1000).toISOString();
    const { error: updateError } = await admin()
      .from('qz_attempts')
      .update({ submitted_at: submittedAt, score: 0, is_late: false })
      .eq('id', attemptId);
    expect(updateError?.message ?? null).toBeNull();
    const after = (await summary(player, contestId)).data![0];
    expect(after.my_state).toBe('submitted');
  });

  test('another player does not see my attempt', async () => {
    const { contestId } = await startedContest(5);
    await begin(await asUser('playerA'), contestId);
    const s = (await summary(await asUser('playerB'), contestId)).data![0];
    expect(s.my_state).toBe('none');
    expect(s.my_attempt_id).toBeNull();
  });

  test('unknown contest returns nothing', async () => {
    await expectDenied(summary(anonClient(), crypto.randomUUID()));
  });
});
