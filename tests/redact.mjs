// 2026-12-11 19:45 KST
// 증거 원문에서 비밀 값만 [가림]으로 바꾼다. 명령줄로 부르면 표준 입력을 가려 표준 출력으로 낸다.
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const MASK = '[가림]';

const rules = [
  // Cookie, Set-Cookie 헤더는 줄 끝까지
  [/^(\s*(?:Set-)?Cookie:\s*).*$/gim, `$1${MASK}`],
  // 값 뒤의 따옴표는 남긴다(사례 4)
  [/(Authorization:\s*Bearer\s+)[^\s"'`]+/gi, `$1${MASK}`],
  [/("(?:access_token|refresh_token|password)"\s*:\s*")(?:[^"\\]|\\.)*(")/g, `$1${MASK}$2`],
  [/((?:access_token|refresh_token)=)[^&\s"']+/g, `$1${MASK}`],
  [/(sb-[A-Za-z0-9-]+-auth-token(?:\.\d+)?=)[^;\s"']+/g, `$1${MASK}`],
  [/sk-or-[A-Za-z0-9_-]+/g, MASK],
  [/sb_secret_[A-Za-z0-9_-]+/g, MASK],
  [/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g, MASK],
];

export function redact(text) {
  return rules.reduce((out, [pattern, replacement]) => out.replace(pattern, replacement), text);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let input = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (chunk) => (input += chunk));
  process.stdin.on('end', () => process.stdout.write(redact(input)));
}
