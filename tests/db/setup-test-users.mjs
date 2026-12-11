// 2026-12-12 00:13 KST
// 시험 계정 6개를 만들고, 역할이 있는 5개에는 qz_profiles 행을 넣는다. 이미 있으면 건너뛴다.
// 비밀번호는 TEST_USER_PASSWORD 환경 변수에서 읽고, 비밀번호와 키는 출력하지 않는다.
// 실행: node tests/db/setup-test-users.mjs
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

export const TEST_USERS = {
  setterA: { email: 'qz-test-setter-a@example.test', display_name: '시험출제자A', role: 'setter' },
  setterB: { email: 'qz-test-setter-b@example.test', display_name: '시험출제자B', role: 'setter' },
  playerA: { email: 'qz-test-player-a@example.test', display_name: '시험응시자A', role: 'player' },
  playerB: { email: 'qz-test-player-b@example.test', display_name: '시험응시자B', role: 'player' },
  playerC: { email: 'qz-test-player-c@example.test', display_name: '시험응시자C', role: 'player' },
  norole: { email: 'qz-test-norole@example.test', display_name: null, role: null },
};

export const NO_SESSION = { auth: { persistSession: false, autoRefreshToken: false } };

export function loadLocalEnv() {
  const file = resolve(import.meta.dirname, '../../.env.local');
  if (existsSync(file)) process.loadEnvFile(file);
}

export function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`환경 변수 ${name}이(가) 없습니다.`);
  return value;
}

export function adminClient() {
  return createClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('SUPABASE_SECRET_KEY'), NO_SESSION);
}

async function findUserId(admin, email) {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(`사용자 목록을 읽지 못함: ${error.message}`);
    const found = data.users.find((u) => u.email === email);
    if (found) return found.id;
    if (data.users.length < 1000) return null;
  }
}

async function main() {
  loadLocalEnv();
  const admin = adminClient();
  const password = requireEnv('TEST_USER_PASSWORD');

  for (const [key, u] of Object.entries(TEST_USERS)) {
    let id = await findUserId(admin, u.email);
    if (id) {
      console.log(`${key}: 계정 있음, 건너뜀`);
    } else {
      const { data, error } = await admin.auth.admin.createUser({ email: u.email, password, email_confirm: true });
      if (error) throw new Error(`${key}: 계정을 만들지 못함: ${error.message}`);
      id = data.user.id;
      console.log(`${key}: 계정 만듦`);
    }
    if (!u.role) continue;

    const { data: row, error: readError } = await admin.from('qz_profiles').select('user_id').eq('user_id', id).maybeSingle();
    if (readError) throw new Error(`${key}: 프로필을 읽지 못함: ${readError.message}`);
    if (row) {
      console.log(`${key}: 프로필 있음, 건너뜀`);
      continue;
    }
    const { error: insertError } = await admin
      .from('qz_profiles')
      .insert({ user_id: id, display_name: u.display_name, role: u.role });
    if (insertError) throw new Error(`${key}: 프로필을 넣지 못함: ${insertError.message}`);
    console.log(`${key}: 프로필 만듦(${u.role})`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
