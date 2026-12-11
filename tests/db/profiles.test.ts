// 2026-12-12 00:56 KST
// 작업 3: 역할 고르기 함수 qz_choose_role. 역할은 한 번만 고르고 바꿀 수 없다(공고 2.1절, PRD F2-4, F2-6, F2-8).
import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { admin, anonClient, asUser, expectBlocked, userId } from './helpers';

vi.setConfig({ testTimeout: 20_000 });

async function clearNorole() {
  await admin().from('qz_profiles').delete().eq('user_id', await userId('norole'));
}

beforeAll(clearNorole);
afterAll(clearNorole); // 다음 실행에 대비해 norole을 「역할 없음」으로 되돌린다

const choose = async (p_display_name: string, p_role: string) =>
  (await asUser('norole')).rpc('qz_choose_role', { p_display_name, p_role });

// 아래 막힘 시험은 프로필이 없을 때 실행해야 뜻이 있으므로, 고르기 시험보다 먼저 둔다.
test('rejects invalid role, empty or long name, and names with @', async () => {
  await expectBlocked(choose('시험무역할', 'admin'), '역할');
  await expectBlocked(choose('   ', 'player'), '표시 이름');
  await expectBlocked(choose('가'.repeat(31), 'player'), '표시 이름');
  await expectBlocked(choose('a@b.c', 'player'), '@');
  const { data } = await admin().from('qz_profiles').select('user_id').eq('user_id', await userId('norole'));
  expect(data).toEqual([]);
});

test('norole user chooses role once', async () => {
  const c = await asUser('norole');
  expect((await c.rpc('qz_choose_role', { p_display_name: ' 시험무역할 ', p_role: 'player' })).error).toBeNull();
  await expectBlocked(c.rpc('qz_choose_role', { p_display_name: '다른이름', p_role: 'setter' }), '이미');
  const { data } = await admin().from('qz_profiles').select('display_name, role').eq('user_id', await userId('norole')).single();
  expect(data).toEqual({ display_name: '시험무역할', role: 'player' }); // 앞뒤 공백을 지우고 처음 값이 남는다
});

test('player with a role cannot choose again', async () => {
  const c = await asUser('playerA');
  await expectBlocked(c.rpc('qz_choose_role', { p_display_name: '시험응시자A', p_role: 'setter' }), '이미');
  const { data } = await admin().from('qz_profiles').select('role').eq('user_id', await userId('playerA')).single();
  expect(data!.role).toBe('player');
});

test('anon cannot execute qz_choose_role', async () => {
  const { error } = await anonClient().rpc('qz_choose_role', { p_display_name: 'x', p_role: 'player' });
  expect(error).not.toBeNull();
  expect(error!.code).toBe('42501');
});

test('concurrent choices leave exactly one profile (PRD F2-6)', async () => {
  await clearNorole();
  const r = await Promise.all([choose('시험동시1', 'player'), choose('시험동시2', 'setter')]);
  expect(r.filter((x) => !x.error)).toHaveLength(1);
  expect(r.filter((x) => x.error?.message.includes('QZ_BLOCKED'))).toHaveLength(1);
  const { data } = await admin().from('qz_profiles').select('display_name').eq('user_id', await userId('norole'));
  expect(data).toHaveLength(1);
});
