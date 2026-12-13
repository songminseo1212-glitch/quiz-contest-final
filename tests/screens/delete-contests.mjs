// 2026-12-13 20:33 KST
// 사용자가 승인한 시험 대회만 지운다. 대회 id와 제목을 둘 다 받아 DB의 제목과 하나라도 다르면 아무것도 지우지 않고 멈춘다.
// 지우는 순서: qz_responses, qz_attempt_items, qz_attempts, qz_questions, qz_sources, qz_contests(자식부터).
// 시험 계정(사용자)은 건드리지 않는다. 결과(지운 행 수와 합계)는 증거 파일에 바로 덧붙인다.
// 사용: node tests/screens/delete-contests.mjs <증거 파일> "<제목>" <대회id>=<대회 제목> [<대회id>=<대회 제목> ...]
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { adminClient, loadLocalEnv } from '../db/setup-test-users.mjs';

loadLocalEnv();
const [, , evArg, label, ...pairs] = process.argv;
if (!evArg || !label || pairs.length === 0) {
  console.error('사용: node tests/screens/delete-contests.mjs <증거 파일> "<제목>" <대회id>=<제목> ...');
  process.exit(2);
}
const ROOT = resolve(import.meta.dirname, '../..');
const ev = resolve(ROOT, evArg);
const kst = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'medium' }).format(new Date());
const admin = adminClient();
const lines = [`실행 시각: ${kst()} KST`, '지울 대회(받은 id와 제목):'];

const targets = pairs.map((p) => {
  const i = p.indexOf('=');
  return { id: p.slice(0, i), title: p.slice(i + 1) };
});
for (const t of targets) lines.push(`  ${t.id} | ${t.title}`);

// 1) 이름과 맞는지 먼저 확인한다. 하나라도 다르면 멈춘다.
for (const t of targets) {
  const { data, error } = await admin.from('qz_contests').select('id, title').eq('id', t.id);
  if (error) throw new Error('대회 조회 실패: ' + error.message);
  if (data.length !== 1 || data[0].title !== t.title) {
    lines.push(`중단: ${t.id}의 제목이 DB와 다르거나 대회가 없음(DB: ${JSON.stringify(data)}). 아무것도 지우지 않았음.`);
    console.log(lines.join('\n'));
    process.exit(1);
  }
  lines.push(`  확인: ${data[0].id} 제목 일치`);
}

// 2) 자식부터 지운다. 지운 행 수는 DB가 돌려준 개수이다.
let grand = 0;
for (const t of targets) {
  const { data: at, error: ae } = await admin.from('qz_attempts').select('id').eq('contest_id', t.id);
  if (ae) throw new Error('응시 조회 실패: ' + ae.message);
  const aids = (at ?? []).map((a) => a.id);
  const del = async (table, col, vals) => {
    if (vals.length === 0) return 0;
    const { count, error } = await admin.from(table).delete({ count: 'exact' }).in(col, vals);
    if (error) throw new Error(`${table} 삭제 실패: ${error.message}`);
    return count ?? 0;
  };
  const done = {};
  done.qz_responses = await del('qz_responses', 'attempt_id', aids);
  done.qz_attempt_items = await del('qz_attempt_items', 'attempt_id', aids);
  done.qz_attempts = await del('qz_attempts', 'id', aids);
  done.qz_questions = await del('qz_questions', 'contest_id', [t.id]);
  done.qz_sources = await del('qz_sources', 'contest_id', [t.id]);
  done.qz_contests = await del('qz_contests', 'id', [t.id]);
  const sum = Object.values(done).reduce((s, n) => s + n, 0);
  grand += sum;
  lines.push(`지움 ${t.id} (${t.title}): ${Object.entries(done).map(([k, v]) => `${k}=${v}`).join(' ')} / 이 대회 합계 ${sum}행`);
}
lines.push(`전체 합계 ${grand}행`);
const out = lines.join('\n');
console.log(out);

if (!existsSync(ev)) {
  const head = execFileSync('git', ['-C', ROOT, 'log', '-1', '--oneline'], { encoding: 'utf8' }).trim();
  writeFileSync(ev, `<!-- ${kst()} KST -->\ngit log -1 --oneline: ${head}\n\n`);
}
const FENCE = '`'.repeat(4);
appendFileSync(ev, `## ${label}\n\n방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 사용자 승인(대회 2개만)을 받은 뒤 실행했다.\n\n출력 원문:\n\n${FENCE}\n${out}\n${FENCE}\n\n`);
