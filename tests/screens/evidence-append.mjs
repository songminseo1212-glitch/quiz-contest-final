// 2026-12-13 20:13 KST
// 앱 안 브라우저 점검 출력을 증거 파일에 덧붙이고, 파일에 쓴 글의 SHA-256이 브라우저가 계산한 값과 같은지 대조한다.
// 사용: node tests/screens/evidence-append.mjs <증거 파일> <제목> <해시 줄이 든 출력 파일> [점검 코드 파일 기본 tests/screens/testid-check.js]
//   출력 파일의 맨 끝 줄은 `SHA256=<해시>`여야 한다. 그 줄을 뺀 나머지 글이 해시 대상이다.
//   증거 파일이 없으면 머리(생성 일시 주석, git log -1 --oneline)를 만든다. 비밀 값은 tests/redact.mjs로 가린다.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { redact } from '../redact.mjs';

const [, , evArg, label, outFile, codeArg = 'tests/screens/testid-check.js'] = process.argv;
if (!evArg || !label || !outFile) {
  console.error('사용: node tests/screens/evidence-append.mjs <증거 파일> <제목> <출력 파일> [코드 파일]');
  process.exit(2);
}
const ROOT = resolve(import.meta.dirname, '../..');
const ev = resolve(ROOT, evArg);
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const raw = readFileSync(resolve(ROOT, outFile), 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '');
const m = raw.match(/\nSHA256=([0-9a-f]{64})$/);
if (!m) {
  console.error('출력 파일 끝에 SHA256=<64자> 줄이 없습니다.');
  process.exit(2);
}
const body = raw.slice(0, m.index);
const browserHash = m[1];
const fileHash = sha(body);
const ok = browserHash === fileHash;
const kst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short', timeStyle: 'medium' }).format(new Date());
const code = readFileSync(resolve(ROOT, codeArg), 'utf8').replace(/\r\n/g, '\n');
const fence = (s) => '````\n' + s.replace(/\s+$/, '') + '\n````\n';

if (!existsSync(ev)) {
  const head = execFileSync('git', ['-C', ROOT, 'log', '-1', '--oneline'], { encoding: 'utf8' }).trim();
  writeFileSync(ev, `<!-- ${kst} KST -->\ngit log -1 --oneline: ${head}\n\n`);
}
appendFileSync(
  ev,
  `## ${label}\n\n해시: 브라우저 ${browserHash}\n해시: 파일에 쓴 글 ${fileHash}\n판정: ${ok ? '옮겨 씀(해시 일치)' : '해시 불일치, 이 출력은 증거로 쓰지 않음'}\n쓴 시각: ${kst} KST\n\n점검 코드는 \`${codeArg}\` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).\n\n출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):\n\n${fence(redact(raw))}\n`,
);
console.log(ok ? '일치 ' + fileHash : '불일치 브라우저=' + browserHash + ' 파일=' + fileHash);
process.exit(ok ? 0 : 1);
