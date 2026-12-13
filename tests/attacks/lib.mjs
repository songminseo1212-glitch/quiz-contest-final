// 2026-12-13 15:15 KST
// 허점 시험(PLAN 작업 12)의 공통 도구.
// 규칙: 로그인은 @example.test 시험 계정만 한다. 비밀번호, 토큰, secret 키는 출력하거나 파일에 쓰지 않는다.
// 출력은 모아 두었다가 tests/redact.mjs의 redact()를 거쳐 tests/evidence/에 저장하고, 같은 내용을 화면에도 찍는다.
// 실행: node --env-file=.env.local tests/attacks/stageN.mjs (환경 변수 값은 읽기만 하고 출력하지 않음)
import { execSync } from 'node:child_process';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { redact } from '../redact.mjs';

export const DEPLOY = 'https://quiz-contest-final-eight.vercel.app';
export const ZERO = '00000000-0000-0000-0000-000000000000';

function need(name) {
  const v = process.env[name];
  if (!v) {
    console.log(`중단: 환경 변수 ${name}가 없습니다. node --env-file=.env.local 로 실행해 주세요.`);
    process.exit(2);
  }
  return v;
}

export const SUPA = need('NEXT_PUBLIC_SUPABASE_URL');
const KEY = need('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY');

// 로그인할 수 있는 계정은 이 표의 시험 계정뿐이다.
const USERS = {
  setterA: 'qz-test-setter-a@example.test',
  setterB: 'qz-test-setter-b@example.test',
  playerA: 'qz-test-player-a@example.test',
  playerB: 'qz-test-player-b@example.test',
  playerC: 'qz-test-player-c@example.test',
  norole: 'qz-test-norole@example.test',
};

const lines = [];
export function out(...parts) {
  const line = parts.join(' ');
  lines.push(line);
}

export function kstNow() {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).replace('T', ' ');
}

// 출력 첫 줄: 같은 실행의 git log -1 --oneline과 배포 화면의 build-sha. 그리고 HEAD와 배포판 사이에 앱 코드 차이가 있는지.
export async function header(title) {
  const head = execSync('git log -1 --oneline', { encoding: 'utf8' }).trim();
  let sha = '읽지 못함';
  try {
    const html = await (await fetch(`${DEPLOY}/`)).text();
    sha = html.match(/data-testid="build-sha"[^>]*>([^<]+)</)?.[1] ?? '표지 없음';
  } catch (e) {
    sha = `읽지 못함(${e.message})`;
  }
  out(`git log -1 --oneline: ${head} | 배포 화면 build-sha: ${sha}`);
  let diff = '확인하지 못함';
  if (/^[0-9a-f]{7}$/.test(sha)) {
    const files = execSync(
      `git diff --name-only ${sha} HEAD -- . ":(exclude)tests" ":(exclude)docs" ":(exclude)*.md" ":(exclude).claude" ":(exclude)report"`,
      { encoding: 'utf8' },
    ).trim();
    diff = files === '' ? '없음(배포판과 HEAD의 앱 코드가 같음)' : `있음:\n${files}`;
  }
  out(`배포판(${sha})과 HEAD 사이의 앱 코드 차이(tests, docs, *.md, .claude, report 제외): ${diff}`);
  out('');
  out(`# ${title}`);
  out('');
  out(`- 실행 시각(KST): ${kstNow()}`);
  out('- 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임(긴 응답 본문은 줄인 곳에 「…(줄임, 전체 N자)」를 표시함).');
  out('- 판정은 이 파일에 적지 않는다. 요청과 응답만 남긴다.');
  out('');
}

export function finish(topic) {
  const stamp = kstNow().slice(0, 16).replace(/[-: ]/g, '').replace(/^(\d{8})(\d{4})$/, '$1-$2');
  const path = join('tests', 'evidence', `${stamp}-attacks-${topic}.md`);
  const text = redact(lines.join('\n') + '\n');
  writeFileSync(path, text, 'utf8');
  process.stdout.write(text);
  console.log(`\n저장함: ${path}`);
}

// 시험 계정으로만 로그인한다. 토큰은 반환만 한다.
export async function signIn(key) {
  const email = USERS[key];
  if (!email || !email.endsWith('@example.test')) {
    console.log(`중단: ${key}는 시험 계정(@example.test)이 아닙니다.`);
    process.exit(3);
  }
  const client = createClient(SUPA, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await client.auth.signInWithPassword({ email, password: need('TEST_USER_PASSWORD') });
  if (error || !data.session) {
    console.log(`중단: ${key} 로그인 실패(${error?.message ?? '세션 없음'})`);
    process.exit(4);
  }
  const who = { key, email, token: data.session.access_token, uid: data.user.id };
  // 배포 화면을 이 사용자로 요청할 때 쓰는 로그인 쿠키(@supabase/ssr 0.12의 형식). 출력하지 않도록 열거되지 않게 둔다.
  Object.defineProperty(who, 'cookie', { value: authCookie(data.session), enumerable: false });
  return who;
}

// @supabase/ssr가 쓰는 쿠키: 이름 sb-<ref>-auth-token, 값 「base64-」+세션 JSON의 base64url, 3180자를 넘으면 .0, .1로 나눔.
function authCookie(session) {
  const name = `sb-${new URL(SUPA).hostname.split('.')[0]}-auth-token`;
  const value = 'base64-' + Buffer.from(JSON.stringify(session)).toString('base64url');
  if (value.length <= 3180) return `${name}=${value}`;
  const parts = [];
  for (let i = 0; i * 3180 < value.length; i++) parts.push(`${name}.${i}=${value.slice(i * 3180, (i + 1) * 3180)}`);
  return parts.join('; ');
}

export function cut(text, n = 700) {
  return text.length > n ? `${text.slice(0, n)}…(줄임, 전체 ${text.length}자)` : text;
}

// Supabase에 직접 보내는 요청. who가 없으면 외부인(publishable 키만)이다.
export async function rest(method, path, { who, body, headers = {} } = {}) {
  const h = { apikey: KEY, ...headers };
  if (who) h.Authorization = `Bearer ${who.token}`;
  if (body !== undefined) h['Content-Type'] = 'application/json';
  const res = await fetch(`${SUPA}${path}`, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: await res.text(), headers: res.headers };
}

// 한 시험을 기록한다. 토큰은 쓰지 않고 「사용자=」로 누구인지만 적는다.
export async function probe(id, desc, method, path, opts = {}, expect = '') {
  const res = await rest(method, path, opts);
  out(`## ${id} ${desc}`);
  out('```');
  out(`사용자=${opts.who ? opts.who.key : '외부인'}`);
  out(`요청: ${method} ${path}`);
  if (opts.headers && Object.keys(opts.headers).length) out(`더한 머리글: ${JSON.stringify(opts.headers)}`);
  if (opts.body !== undefined) out(`본문: ${cut(JSON.stringify(opts.body), 400)}`);
  out(`응답: ${res.status} ${cut(res.body)}`);
  if (expect) out(`기대: ${expect}`);
  out('```');
  out('');
  return res;
}

export function note(text) {
  out(text);
  out('');
}

// 단계 사이에 대회 id 같은 것을 넘기는 파일(저장소 밖 임시 폴더).
const STATE = join(tmpdir(), 'qz-attack-state.json');
export function loadState() {
  return existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : {};
}
export function saveState(s) {
  writeFileSync(STATE, JSON.stringify(s, null, 2));
}
