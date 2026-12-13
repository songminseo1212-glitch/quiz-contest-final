// 2026-12-13 15:45 KST
// 시험 명령을 실행하고 그 출력을 증거 파일로 남긴다. 첫 줄은 lib.mjs의 header()와 같다(git log -1 --oneline과 배포 build-sha).
// 출력은 redact()를 거쳐 저장한다. 비밀번호와 키는 시험 도우미가 .env.local에서 읽고 출력하지 않는다.
// 실행(사용자): node --env-file=.env.local tests/attacks/record.mjs <주제> <vitest 인자...>
import { spawnSync } from 'node:child_process';
import { finish, header, out } from './lib.mjs';

const [topic, ...args] = process.argv.slice(2);
if (!topic || args.length === 0) {
  console.log('사용법: node --env-file=.env.local tests/attacks/record.mjs <주제> <vitest 인자...>');
  process.exit(2);
}
await header(`시험 실행 기록: ${topic}`);
const cmd = `npx vitest run ${args.map((a) => (/\s/.test(a) ? `"${a}"` : a)).join(' ')}`;
out('```');
out(`$ ${cmd}`);
const r = spawnSync(cmd, { shell: true, encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1' } });
out((r.stdout ?? '') + (r.stderr ?? ''));
out(`종료 코드: ${r.status}`);
out('```');
finish(topic);
