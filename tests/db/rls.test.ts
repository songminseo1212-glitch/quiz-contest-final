// 2026-12-12 00:13 KST
// 작업 2: qz_ 테이블의 읽기 권한과 RLS, 테이블 직접 쓰기 금지를 실제 프로젝트에 요청해 본다.
// 먼저 node tests/db/setup-test-users.mjs로 시험 계정을 만든다.
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { admin, anonClient, asUser, userId, type UserKey } from './helpers';

vi.setConfig({ testTimeout: 20_000 });

test('anon reads contests', async () => {
  const { error } = await anonClient().from('qz_contests').select('id,title,starts_at,ends_at');
  expect(error).toBeNull();
});

test.each(['qz_profiles', 'qz_sources', 'qz_questions', 'qz_attempts', 'qz_attempt_items', 'qz_responses'])(
  'anon cannot read %s',
  async (t) => {
    const { data, error } = await anonClient().from(t).select('*');
    expect(error !== null || data!.length === 0).toBe(true);
  },
);

test.each(['qz_profiles', 'qz_contests', 'qz_sources', 'qz_questions', 'qz_attempts', 'qz_attempt_items', 'qz_responses'])(
  'authenticated cannot insert into %s',
  async (t) => {
    const c = await asUser('playerA');
    const { error } = await c.from(t).insert({});
    expect(error).not.toBeNull();
  },
);

test('player cannot update own role', async () => {
  const c = await asUser('playerA');
  const { error } = await c.from('qz_profiles').update({ role: 'setter' }).eq('user_id', await userId('playerA'));
  expect(error?.code).toBe('42501'); // PLAN에 더함: 권한 거부로 막혔는지 본다
  const { data } = await admin().from('qz_profiles').select('role').eq('user_id', await userId('playerA')).single();
  expect(data!.role).toBe('player');
});

test('profiles: only own row', async () => {
  const c = await asUser('playerA');
  const { data } = await c.from('qz_profiles').select('user_id');
  expect(data!.map((r) => r.user_id)).toEqual([await userId('playerA')]);
});

test('no email column is exposed through profiles', async () => {
  const c = await asUser('playerA');
  const { data } = await c.from('qz_profiles').select('*');
  expect(JSON.stringify(data)).not.toContain('@');
});

// PLAN에 없는 추가 시험: 위 시험은 테이블이 비어 있을 때도 통과하므로, qz_private 보조 함수를 쓰는 정책이
// 실제 행에서 동작하는지 본다. admin으로 행을 넣고, DESIGN 5.2절 표대로 보이는지 확인한 뒤 지운다.
describe('read policies on real rows (DESIGN 5.2)', () => {
  const ids = { contest: '', question: '', attempt: '' };

  beforeAll(async () => {
    const a = admin();
    const now = Date.now();
    const { data: contest, error: e1 } = await a
      .from('qz_contests')
      .insert({
        setter_id: await userId('setterA'),
        title: '[시험] RLS 정책 확인',
        starts_at: new Date(now + 10 * 60_000).toISOString(),
        ends_at: new Date(now + 40 * 60_000).toISOString(),
      })
      .select('id')
      .single();
    if (e1) throw new Error(e1.message);
    ids.contest = contest.id;
    const { error: e2 } = await a.from('qz_sources').insert({ contest_id: ids.contest, body: '시험 자료 문장입니다.' });
    if (e2) throw new Error(e2.message);
    const { data: q, error: e3 } = await a
      .from('qz_questions')
      .insert({ contest_id: ids.contest, body: '시험 문항', choices: ['가', '나', '다', '라'], correct_choice: 2 })
      .select('id')
      .single();
    if (e3) throw new Error(e3.message);
    ids.question = q.id;
    const { data: at, error: e4 } = await a
      .from('qz_attempts')
      .insert({ contest_id: ids.contest, player_id: await userId('playerA') })
      .select('id')
      .single();
    if (e4) throw new Error(e4.message);
    ids.attempt = at.id;
    const { error: e5 } = await a
      .from('qz_attempt_items')
      .insert({ attempt_id: ids.attempt, position: 1, question_id: ids.question, choice_order: [3, 1, 4, 2] });
    if (e5) throw new Error(e5.message);
    const { error: e6 } = await a.from('qz_responses').insert({ attempt_id: ids.attempt, question_id: ids.question, choice: 2 });
    if (e6) throw new Error(e6.message);
  });

  afterAll(async () => {
    const a = admin();
    if (ids.attempt) {
      await a.from('qz_responses').delete().eq('attempt_id', ids.attempt);
      await a.from('qz_attempt_items').delete().eq('attempt_id', ids.attempt);
      await a.from('qz_attempts').delete().eq('id', ids.attempt);
    }
    if (ids.contest) {
      await a.from('qz_questions').delete().eq('contest_id', ids.contest);
      await a.from('qz_sources').delete().eq('contest_id', ids.contest);
      await a.from('qz_contests').delete().eq('id', ids.contest);
    }
  });

  async function rows(key: UserKey, table: string, column: string, value: string) {
    const c = await asUser(key);
    const { data, error } = await c.from(table).select('*').eq(column, value);
    expect(error).toBeNull(); // 정책 안의 보조 함수 권한 오류가 없어야 한다
    return data!.length;
  }

  test('contest setter reads own source, questions and attempts', async () => {
    expect(await rows('setterA', 'qz_sources', 'contest_id', ids.contest)).toBe(1);
    expect(await rows('setterA', 'qz_questions', 'contest_id', ids.contest)).toBe(1);
    expect(await rows('setterA', 'qz_attempts', 'contest_id', ids.contest)).toBe(1);
  });

  test('contest setter cannot read attempt items or responses', async () => {
    expect(await rows('setterA', 'qz_attempt_items', 'attempt_id', ids.attempt)).toBe(0);
    expect(await rows('setterA', 'qz_responses', 'attempt_id', ids.attempt)).toBe(0);
  });

  test('other setter reads nothing of this contest', async () => {
    for (const [t, col, v] of [
      ['qz_sources', 'contest_id', ids.contest],
      ['qz_questions', 'contest_id', ids.contest],
      ['qz_attempts', 'contest_id', ids.contest],
    ]) {
      expect(await rows('setterB', t, col, v)).toBe(0);
    }
  });

  test('player reads own attempt, items and responses but not source or questions', async () => {
    expect(await rows('playerA', 'qz_attempts', 'id', ids.attempt)).toBe(1);
    expect(await rows('playerA', 'qz_attempt_items', 'attempt_id', ids.attempt)).toBe(1);
    expect(await rows('playerA', 'qz_responses', 'attempt_id', ids.attempt)).toBe(1);
    expect(await rows('playerA', 'qz_sources', 'contest_id', ids.contest)).toBe(0);
    expect(await rows('playerA', 'qz_questions', 'contest_id', ids.contest)).toBe(0);
  });

  test('other player cannot read my attempt, items or responses', async () => {
    expect(await rows('playerB', 'qz_attempts', 'id', ids.attempt)).toBe(0);
    expect(await rows('playerB', 'qz_attempt_items', 'attempt_id', ids.attempt)).toBe(0);
    expect(await rows('playerB', 'qz_responses', 'attempt_id', ids.attempt)).toBe(0);
  });

  test('anon sees the contest but none of its rows', async () => {
    const { data } = await anonClient().from('qz_contests').select('id').eq('id', ids.contest);
    expect(data).toHaveLength(1);
    for (const t of ['qz_sources', 'qz_questions', 'qz_attempts', 'qz_attempt_items', 'qz_responses']) {
      const { data: d, error } = await anonClient().from(t).select('*');
      expect(error !== null || d!.length === 0).toBe(true);
    }
  });

  test('player cannot change own attempt or responses directly', async () => {
    const c = await asUser('playerA');
    // 제약(qz_attempts_submit_state)이 아니라 권한 때문에 막혔는지 오류 코드로 본다. 42501은 권한 거부다.
    const r1 = await c.from('qz_attempts').update({ leave_count: 0 }).eq('id', ids.attempt);
    const r2 = await c.from('qz_responses').update({ choice: 1 }).eq('attempt_id', ids.attempt);
    const r3 = await c.from('qz_responses').delete().eq('attempt_id', ids.attempt);
    expect([r1.error?.code, r2.error?.code, r3.error?.code]).toEqual(['42501', '42501', '42501']);
    const { data: at } = await admin().from('qz_attempts').select('score').eq('id', ids.attempt).single();
    const { data: rs } = await admin().from('qz_responses').select('choice').eq('attempt_id', ids.attempt);
    expect(at!.score).toBeNull();
    expect(rs).toEqual([{ choice: 2 }]);
  });
});
