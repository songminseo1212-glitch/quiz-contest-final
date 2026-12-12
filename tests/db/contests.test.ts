// 2026-12-13 01:09 KST
// 작업 4: 대회 개최와 수정. 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
import { afterAll, describe, expect, test } from 'vitest';
import {
  admin,
  anonClient,
  asUser,
  deleteMadeContests,
  expectBlocked,
  makeContest,
  shiftContest,
  startOfThisMinute,
  userId,
} from './helpers';

const MIN = 60_000;
const iso = (d: Date) => d.toISOString();
const create = (c: Awaited<ReturnType<typeof asUser>>, title: string, startsAt: Date, endsAt: Date) =>
  c.rpc('qz_create_contest', { p_title: title, p_starts_at: iso(startsAt), p_ends_at: iso(endsAt) });

afterAll(deleteMadeContests);

describe('qz_create_contest', () => {
  test('setter creates contest and anon sees it in the list', async () => {
    const setter = await asUser('setterA');
    const id = await makeContest(setter);
    const { data, error } = await anonClient().from('qz_contests').select('id,title,setter_id').eq('id', id);
    expect(error).toBeNull();
    expect(data).toHaveLength(1);
    expect(data![0].setter_id).toBe(await userId('setterA'));
  });

  test('creates contest starting in the current minute', async () => {
    const setter = await asUser('setterA');
    const start = await startOfThisMinute();
    const { data, error } = await create(setter, '[시험] 지금 이 분', start, new Date(start.getTime() + 30 * MIN));
    expect(error).toBeNull();
    await admin().from('qz_contests').delete().eq('id', data);
  });

  test('rejects start before current minute', async () => {
    const setter = await asUser('setterA');
    const start = new Date(Date.now() - 2 * MIN);
    await expectBlocked(create(setter, '[시험] 과거', start, new Date(start.getTime() + 30 * MIN)), '시작 시각');
  });

  test.each([
    ['5 minutes 59 seconds', 5 * MIN + 59_000],
    ['24 hours 1 minute', 24 * 60 * MIN + MIN],
  ])('rejects bad length: %s', async (_name, ms) => {
    const setter = await asUser('setterA');
    const start = new Date(Date.now() + 10 * MIN);
    await expectBlocked(create(setter, '[시험] 길이', start, new Date(start.getTime() + ms)), '길이');
  });

  test.each([
    ['exactly 6 minutes', 6 * MIN],
    ['exactly 24 hours', 24 * 60 * MIN],
  ])('accepts %s', async (_name, ms) => {
    const setter = await asUser('setterA');
    const start = new Date(Date.now() + 10 * MIN);
    const { data, error } = await create(setter, '[시험] 경계', start, new Date(start.getTime() + ms));
    expect(error).toBeNull();
    await admin().from('qz_contests').delete().eq('id', data);
  });

  test.each([
    ['empty title', ''],
    ['blank title', '   '],
    ['101 characters', '가'.repeat(101)],
  ])('rejects %s', async (_name, title) => {
    const setter = await asUser('setterA');
    const start = new Date(Date.now() + 10 * MIN);
    await expectBlocked(create(setter, title, start, new Date(start.getTime() + 30 * MIN)), '제목');
  });

  test('accepts a 100 character title', async () => {
    const setter = await asUser('setterA');
    const start = new Date(Date.now() + 10 * MIN);
    const { data, error } = await create(setter, '가'.repeat(100), start, new Date(start.getTime() + 30 * MIN));
    expect(error).toBeNull();
    await admin().from('qz_contests').delete().eq('id', data);
  });

  test('player and norole cannot create', async () => {
    const start = new Date(Date.now() + 10 * MIN);
    const end = new Date(start.getTime() + 30 * MIN);
    await expectBlocked(create(await asUser('playerA'), '[시험] 응시자', start, end), '출제자');
    await expectBlocked(create(await asUser('norole'), '[시험] 무역할', start, end), '출제자');
  });

  test('anon cannot execute qz_create_contest', async () => {
    const start = new Date(Date.now() + 10 * MIN);
    const { error } = await create(anonClient(), '[시험] 외부인', start, new Date(start.getTime() + 30 * MIN));
    expect(error).not.toBeNull();
  });
});

describe('qz_update_contest', () => {
  const update = (c: Awaited<ReturnType<typeof asUser>>, id: string, title: string, startsAt: Date, endsAt: Date) =>
    c.rpc('qz_update_contest', { p_id: id, p_title: title, p_starts_at: iso(startsAt), p_ends_at: iso(endsAt) });

  test('owner updates before start', async () => {
    const setter = await asUser('setterA');
    const id = await makeContest(setter);
    const start = new Date(Date.now() + 20 * MIN);
    const { error } = await update(setter, id, '[시험] 바꾼 제목', start, new Date(start.getTime() + 60 * MIN));
    expect(error).toBeNull();
    const { data } = await admin().from('qz_contests').select('title, starts_at').eq('id', id).single();
    expect(data!.title).toBe('[시험] 바꾼 제목');
    expect(new Date(data!.starts_at).getTime()).toBe(start.getTime());
  });

  test('owner cannot update to invalid values', async () => {
    const setter = await asUser('setterA');
    const id = await makeContest(setter);
    const past = new Date(Date.now() - 5 * MIN);
    await expectBlocked(update(setter, id, '[시험] 과거로', past, new Date(past.getTime() + 30 * MIN)), '시작 시각');
    const start = new Date(Date.now() + 20 * MIN);
    await expectBlocked(update(setter, id, '[시험] 짧게', start, new Date(start.getTime() + 3 * MIN)), '길이');
    const { data } = await admin().from('qz_contests').select('title').eq('id', id).single();
    expect(data!.title).not.toBe('[시험] 과거로');
    expect(data!.title).not.toBe('[시험] 짧게');
  });

  test('other setter cannot update', async () => {
    const id = await makeContest(await asUser('setterA'));
    const start = new Date(Date.now() + 20 * MIN);
    await expectBlocked(
      update(await asUser('setterB'), id, '[시험] 남의 대회', start, new Date(start.getTime() + 30 * MIN)),
      '내 대회',
    );
    const { data } = await admin().from('qz_contests').select('title').eq('id', id).single();
    expect(data!.title).not.toBe('[시험] 남의 대회');
  });

  test('player cannot update', async () => {
    const id = await makeContest(await asUser('setterA'));
    const start = new Date(Date.now() + 20 * MIN);
    await expectBlocked(update(await asUser('playerA'), id, '[시험] 응시자', start, new Date(start.getTime() + 30 * MIN)));
  });

  test('unknown contest is blocked', async () => {
    const start = new Date(Date.now() + 20 * MIN);
    await expectBlocked(
      update(await asUser('setterA'), crypto.randomUUID(), '[시험] 없는 대회', start, new Date(start.getTime() + 30 * MIN)),
      '찾을 수 없',
    );
  });

  test('owner cannot update after start', async () => {
    const setter = await asUser('setterA');
    const id = await makeContest(setter);
    await shiftContest(id, 11);
    const start = new Date(Date.now() + 20 * MIN);
    await expectBlocked(update(setter, id, '[시험] 시작 뒤', start, new Date(start.getTime() + 30 * MIN)), '시작');
    const { data } = await admin().from('qz_contests').select('title').eq('id', id).single();
    expect(data!.title).not.toBe('[시험] 시작 뒤');
  });

  test('anon cannot execute qz_update_contest', async () => {
    const id = await makeContest(await asUser('setterA'));
    const start = new Date(Date.now() + 20 * MIN);
    const { error } = await update(anonClient(), id, '[시험] 외부인', start, new Date(start.getTime() + 30 * MIN));
    expect(error).not.toBeNull();
  });
});
