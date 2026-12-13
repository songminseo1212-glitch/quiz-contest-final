// 2026-12-13 20:30 KST
// 정리 목록용. 모든 대회와 딸린 행 수를 읽기만 해서 보여 주고 증거 파일에 바로 덧붙인다. 지우지 않는다.
// 사용: node tests/screens/list-contests.mjs <증거 파일> "<제목>"
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { adminClient, loadLocalEnv } from '../db/setup-test-users.mjs';

loadLocalEnv();
const [, , evArg, label] = process.argv;
if (!evArg || !label) {
  console.error('사용: node tests/screens/list-contests.mjs <증거 파일> "<제목>"');
  process.exit(2);
}
const ROOT = resolve(import.meta.dirname, '../..');
const ev = resolve(ROOT, evArg);
const kst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'medium' }).format(new Date());
const admin = adminClient();

const { data: contests, error } = await admin.from('qz_contests').select('id, title, starts_at, ends_at').order('starts_at');
if (error) throw new Error('대회 조회 실패: ' + error.message);

const lines = [`조회 시각: ${kst} KST`, `qz_contests ${contests.length}행`];
for (const c of contests) {
  const count = async (table, col, vals) => {
    const { count: n, error: e } = await admin.from(table).select('*', { count: 'exact', head: true }).in(col, vals);
    if (e) throw new Error(`${table} 조회 실패: ${e.message}`);
    return n;
  };
  const { data: at } = await admin.from('qz_attempts').select('id').eq('contest_id', c.id);
  const aids = (at ?? []).map((a) => a.id);
  const kids = {
    qz_sources: await count('qz_sources', 'contest_id', [c.id]),
    qz_questions: await count('qz_questions', 'contest_id', [c.id]),
    qz_attempts: aids.length,
    qz_attempt_items: aids.length ? await count('qz_attempt_items', 'attempt_id', aids) : 0,
    qz_responses: aids.length ? await count('qz_responses', 'attempt_id', aids) : 0,
  };
  lines.push(`${c.id} | ${c.title} | ${c.starts_at} ~ ${c.ends_at} | ${Object.entries(kids).map(([k, v]) => `${k}=${v}`).join(' ')}`);
}
const out = lines.join('\n');
console.log(out);

if (!existsSync(ev)) {
  const head = execFileSync('git', ['-C', ROOT, 'log', '-1', '--oneline'], { encoding: 'utf8' }).trim();
  writeFileSync(ev, `<!-- ${kst} KST -->\ngit log -1 --oneline: ${head}\n\n`);
}
const FENCE = '`'.repeat(4);
appendFileSync(ev, `## ${label}\n\n방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.\n\n출력 원문:\n\n${FENCE}\n${out}\n${FENCE}\n\n`);
