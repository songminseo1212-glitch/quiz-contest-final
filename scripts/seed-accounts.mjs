// 2026-12-12 01:00 KST
// 채점용 계정 5개(공고 4.2절 1번 표)를 만들고 qz_profiles에 역할과 표시 이름을 넣는다.
// 비밀번호는 .env.local의 GRADER_PW_* 환경 변수에서 읽고, 비밀번호와 키는 출력하지 않는다.
// 이미 있는 계정은 비밀번호를 바꾸지 않고 건너뛴다. 이미 있는 프로필이 표와 다르면 고치지 않고 알린다.
// 실행: node scripts/seed-accounts.mjs
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createClient } from '@supabase/supabase-js';

const ACCOUNTS = [
  { email: 'haewoong150+setter1@gmail.com', display_name: '출제자1', role: 'setter', pw: 'GRADER_PW_SETTER1' },
  { email: 'haewoong150+setter2@gmail.com', display_name: '출제자2', role: 'setter', pw: 'GRADER_PW_SETTER2' },
  { email: 'haewoong150+player1@gmail.com', display_name: '응시자1', role: 'player', pw: 'GRADER_PW_PLAYER1' },
  { email: 'haewoong150+player2@gmail.com', display_name: '응시자2', role: 'player', pw: 'GRADER_PW_PLAYER2' },
  { email: 'haewoong150+player3@gmail.com', display_name: '응시자3', role: 'player', pw: 'GRADER_PW_PLAYER3' },
];

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`환경 변수 ${name}이(가) 없습니다.`);
  return value;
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
  const envFile = resolve(import.meta.dirname, '../.env.local');
  if (existsSync(envFile)) process.loadEnvFile(envFile);
  const admin = createClient(requireEnv('NEXT_PUBLIC_SUPABASE_URL'), requireEnv('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // 비밀번호가 하나라도 없으면 아무것도 만들지 않는다.
  for (const a of ACCOUNTS) requireEnv(a.pw);

  let problems = 0;
  for (const a of ACCOUNTS) {
    let id = await findUserId(admin, a.email);
    if (id) {
      console.log(`${a.display_name}: 계정 있음, 건너뜀(비밀번호는 바꾸지 않음)`);
    } else {
      const { data, error } = await admin.auth.admin.createUser({ email: a.email, password: process.env[a.pw], email_confirm: true });
      if (error) throw new Error(`${a.display_name}: 계정을 만들지 못함: ${error.message}`);
      id = data.user.id;
      console.log(`${a.display_name}: 계정 만듦(확인 메일 없이 바로 로그인)`);
    }

    const { data: row, error: readError } = await admin
      .from('qz_profiles')
      .select('display_name, role')
      .eq('user_id', id)
      .maybeSingle();
    if (readError) throw new Error(`${a.display_name}: 프로필을 읽지 못함: ${readError.message}`);
    if (row) {
      const same = row.display_name === a.display_name && row.role === a.role;
      console.log(`${a.display_name}: 프로필 있음(${row.display_name}, ${row.role})${same ? '' : ' - 표와 다름, 고치지 않음'}`);
      if (!same) problems++;
      continue;
    }
    const { error: insertError } = await admin.from('qz_profiles').insert({ user_id: id, display_name: a.display_name, role: a.role });
    if (insertError) throw new Error(`${a.display_name}: 프로필을 넣지 못함: ${insertError.message}`);
    console.log(`${a.display_name}: 프로필 만듦(${a.role})`);
  }
  if (problems) {
    console.error(`표와 다른 프로필 ${problems}개`);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
