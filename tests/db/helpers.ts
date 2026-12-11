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

// 권한 오류가 나거나, 결과가 비어 있어야 한다.
export async function expectDenied(p: PromiseLike<{ data: unknown; error: unknown }>) {
  const { data, error } = await p;
  const empty = data == null || (Array.isArray(data) && data.length === 0);
  expect(error !== null || empty).toBe(true);
}
