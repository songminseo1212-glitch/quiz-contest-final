// 2026-12-12 00:13 KST
// 작업 2: qz_ 테이블의 읽기 권한과 RLS, 테이블 직접 쓰기 금지를 실제 프로젝트에 요청해 본다.
// 먼저 node tests/db/setup-test-users.mjs로 시험 계정을 만든다.
import { expect, test, vi } from 'vitest';
import { admin, anonClient, asUser, userId } from './helpers';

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
  await c.from('qz_profiles').update({ role: 'setter' }).eq('user_id', await userId('playerA'));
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
