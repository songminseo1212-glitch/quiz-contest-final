// 2026-12-12 00:13 KST
// DB 규칙 시험 도우미. 실제 Supabase 프로젝트에 시험 계정으로 요청한다.
// admin()은 시험 준비와 결과 확인에만 쓴다. 키와 토큰은 출력하지 않는다.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { expect } from 'vitest';
import { NO_SESSION, TEST_USERS, adminClient, loadLocalEnv, requireEnv } from './setup-test-users.mjs';

loadLocalEnv();

export type UserKey = keyof typeof TEST_USERS;

let adminCache: SupabaseClient | null = null;

export function admin(): SupabaseClient {
  adminCache ??= adminClient();
  return adminCache!;
}

export function anonClient(): SupabaseClient {
  return createClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'), NO_SESSION);
}

const sessions = new Map<UserKey, Promise<{ client: SupabaseClient; id: string }>>();

function signIn(key: UserKey) {
  let session = sessions.get(key);
  if (!session) {
    session = (async () => {
      const client = anonClient();
      const { data, error } = await client.auth.signInWithPassword({
        email: TEST_USERS[key].email,
        password: requireEnv('TEST_USER_PASSWORD'),
      });
      if (error || !data.user) throw new Error(`${key} 로그인 실패: ${error?.message ?? '사용자 없음'}`);
      return { client, id: data.user.id };
    })();
    sessions.set(key, session);
  }
  return session;
}

export async function asUser(key: UserKey): Promise<SupabaseClient> {
  return (await signIn(key)).client;
}

export async function userId(key: UserKey): Promise<string> {
  return (await signIn(key)).id;
}

// 함수가 QZ_BLOCKED로 막았는지 본다. reason이 있으면 그 글도 메시지에 있어야 한다.
export async function expectBlocked(p: PromiseLike<{ error: { message?: string } | null }>, reason?: string) {
  const { error } = await p;
  expect(error?.message ?? '(오류 없음)').toContain('QZ_BLOCKED');
  if (reason) expect(error!.message).toContain(reason);
}

const MINUTE = 60_000;
const madeContests: string[] = [];

// 지금 이 분의 시작을 돌려준다. 분이 바뀌는 순간에 DB로 요청이 가서 「지금 이 분」이 과거가 되는 일을 피하려고,
// 분 끝 5초 안이면 다음 분이 될 때까지 기다린다.
export async function startOfThisMinute(): Promise<Date> {
  const now = new Date();
  if (now.getSeconds() >= 55) await new Promise((r) => setTimeout(r, (61 - now.getSeconds()) * 1000));
  const t = new Date();
  t.setSeconds(0, 0);
  return t;
}

// 출제자가 대회를 만든다. 기본은 10분 뒤 시작, 30분 길이. 제목은 [시험]으로 시작한다(PLAN 작업 14).
export async function makeContest(
  setter: SupabaseClient,
  opts: { startsInMin?: number; durationMin?: number } = {},
): Promise<string> {
  const startsAt = new Date(Date.now() + (opts.startsInMin ?? 10) * MINUTE);
  const endsAt = new Date(startsAt.getTime() + (opts.durationMin ?? 30) * MINUTE);
  const { data, error } = await setter.rpc('qz_create_contest', {
    p_title: `[시험] 대회 ${crypto.randomUUID().slice(0, 8)}`,
    p_starts_at: startsAt.toISOString(),
    p_ends_at: endsAt.toISOString(),
  });
  if (error) throw new Error(`대회 만들기 실패: ${error.message}`);
  madeContests.push(data as string);
  return data as string;
}

// 시간이 흐른 것을 흉내 낸다. 시작과 종료를 함께 앞당긴다(admin 전용).
export async function shiftContest(id: string, minutesBack: number): Promise<void> {
  const { data, error } = await admin().from('qz_contests').select('starts_at, ends_at').eq('id', id).single();
  if (error) throw new Error(`대회 읽기 실패: ${error.message}`);
  const back = (iso: string) => new Date(new Date(iso).getTime() - minutesBack * MINUTE).toISOString();
  const { error: e2 } = await admin()
    .from('qz_contests')
    .update({ starts_at: back(data.starts_at), ends_at: back(data.ends_at) })
    .eq('id', id);
  if (e2) throw new Error(`대회 앞당기기 실패: ${e2.message}`);
}

// makeContest로 만든 대회를 지운다. 대회에 딸린 행이 생기는 시험(작업 5 이후)은 그 행을 먼저 지워야 한다.
export async function deleteMadeContests(): Promise<void> {
  if (madeContests.length === 0) return;
  await admin().from('qz_contests').delete().in('id', madeContests.splice(0));
}

// 권한 오류가 나거나, 결과가 비어 있어야 한다.
export async function expectDenied(p: PromiseLike<{ data: unknown; error: unknown }>) {
  const { data, error } = await p;
  const empty = data == null || (Array.isArray(data) && data.length === 0);
  expect(error !== null || empty).toBe(true);
}
