// 2026-12-13 20:27 KST
// 단계 4 시험용. 대회별 응시 기록(qz_attempts)을 읽기만 해서 증거 파일에 바로 덧붙인다(사람이 옮겨 적지 않음).
// 이메일, 비밀 값은 출력하지 않고, 응시자는 시험 계정 이름(playerB 등)으로만 적는다.
// 사용: node tests/screens/check-attempts.mjs <증거 파일> "<제목>" 이름=대회id [이름=대회id ...]
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { TEST_USERS, adminClient, loadLocalEnv } from '../db/setup-test-users.mjs';

loadLocalEnv();
const [, , evArg, label, ...pairs] = process.argv;
if (!evArg || !label || pairs.length === 0) {
  console.error('사용: node tests/screens/check-attempts.mjs <증거 파일> "<제목>" 이름=대회id ...');
  process.exit(2);
}
const ROOT = resolve(import.meta.dirname, '../..');
const ev = resolve(ROOT, evArg);
const kst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'medium' }).format(new Date());
const admin = adminClient();

const users = [];
for (let page = 1; ; page++) {
  const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw new Error('사용자 목록 실패: ' + error.message);
  users.push(...data.users);
  if (data.users.length < 200) break;
}
const nameOf = (id) => {
  const u = users.find((x) => x.id === id);
  const key = u && Object.entries(TEST_USERS).find(([, v]) => v.email === u.email)?.[0];
  return key ?? '시험 계정이 아님';
};

const lines = [`실행: node tests/screens/check-attempts.mjs ${pairs.join(' ')}`, `조회 시각: ${kst} KST`];
for (const pair of pairs) {
  const [name, id] = pair.split('=');
  const { data, error } = await admin
    .from('qz_attempts')
    .select('id, player_id, started_at, submitted_at, score, is_late, leave_count')
    .eq('contest_id', id)
    .order('started_at');
  if (error) throw new Error(`${name} 조회 실패: ${error.message}`);
  lines.push(`${name} (${id}): qz_attempts ${data.length}행`);
  for (const r of data) {
    lines.push(`  응시자=${nameOf(r.player_id)} 시작=${r.started_at} 제출=${r.submitted_at} 점수=${r.score} 지각=${r.is_late} leave_count=${r.leave_count}`);
  }
}
const out = lines.join('\n');
console.log(out);

if (!existsSync(ev)) {
  const head = execFileSync('git', ['-C', ROOT, 'log', '-1', '--oneline'], { encoding: 'utf8' }).trim();
  writeFileSync(ev, `<!-- ${kst} KST -->\ngit log -1 --oneline: ${head}\n\n`);
}
const FENCE = '`'.repeat(4);
appendFileSync(ev, `## ${label}\n\n방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.\n\n출력 원문:\n\n${FENCE}\n${out}\n${FENCE}\n\n`);
