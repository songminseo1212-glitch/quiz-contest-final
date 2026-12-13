// 2026-12-13 18:36 KST
// 허점 시험 단계 6의 공통 도구: 배포 화면(HTML과 RSC 응답)을 사용자별로 받아, 정답 단서 낱말과 XSS 글을 센다.
// 쿠키와 토큰은 출력하지 않는다. 찾은 낱말은 앞뒤 40글자만 적는다.
import { DEPLOY, out } from './lib.mjs';

// 정답 단서: 열 이름과, 단계 6 대회에만 넣은 표지 글(판단 기준, 출처, 자료, 초안, 근거 문장).
export const ANSWER_WORDS = [
  'correct_choice', 'is_correct', 'correct', 'evidence_source', 'evidence', 'criterion',
  '단계6판단기준표지', '단계6출처표지', '단계6자료표지', '단계6초안표지',
  '별빛리의 다리는 두 개다', '별빛리의 학교는 하나다', '별빛리의 시장은 네 곳이다', '별빛리의 산은 다섯 개다',
];

// XSS 글: 그대로(raw)와 HTML로 바뀐 것(escaped)을 따로 센다.
export const XSS = [
  ['<img src=x onerror=alert(1)>', '&lt;img src=x onerror=alert(1)&gt;'],
  ['<script>alert(1)</script>', '&lt;script&gt;alert(1)&lt;/script&gt;'],
  ['"><svg onload=alert(1)>', '&quot;&gt;&lt;svg onload=alert(1)&gt;'],
];

const NAMES = { playerA: '응A', playerB: '응B', setterA: '출A', setterB: '출B', norole: '역할 없음' };
export const label = (who) => (who ? NAMES[who.key] ?? who.key : '외부인');

// 한 화면을 HTML과 RSC로 받는다.
export async function getPage(who, path) {
  const res = [];
  for (const kind of ['HTML', 'RSC']) {
    const headers = kind === 'RSC' ? { RSC: '1' } : {};
    if (who) headers.Cookie = who.cookie;
    const r = await fetch(`${DEPLOY}${path}`, { headers, redirect: 'manual' });
    const text = await r.text();
    res.push({ kind, path, status: r.status, location: r.headers.get('location') ?? '', text, bytes: Buffer.byteLength(text) });
  }
  return res;
}

function contexts(text, word, max = 5) {
  const found = [];
  let i = text.indexOf(word);
  while (i >= 0 && found.length < max) {
    found.push(text.slice(Math.max(0, i - 40), i + word.length + 40).replace(/\s+/g, ' '));
    i = text.indexOf(word, i + word.length);
  }
  return found;
}
const count = (text, w) => text.split(w).length - 1;

// 정답 단서 검사. 하나도 없어도 주소, 크기, 낱말별 개수를 남긴다.
export function scanAnswers(id, who, pages, expect) {
  for (const p of pages) {
    out(`### ${id} 정답 단서 검사: ${label(who)}, ${p.kind} GET ${p.path}`);
    out('```');
    out(`상태 ${p.status}${p.location ? `, 이동 ${p.location}` : ''}, 응답 크기 ${p.bytes}바이트, 로그인 화면으로 보임(data-testid="logout" 있음): ${p.text.includes('data-testid="logout"') || p.text.includes('"data-testid":"logout"') ? '예' : '아니오'}`);
    out(`낱말별 개수: ${ANSWER_WORDS.map((w) => `${w}=${count(p.text, w)}`).join(', ')}`);
    for (const w of ANSWER_WORDS) {
      for (const c of contexts(p.text, w)) out(`  [${w}] …${c}…`);
    }
    if (expect) out(`기대: ${expect}`);
    out('```');
    out('');
  }
}

// XSS 검사: HTML에 그대로 나온 개수(0이어야 함)와 바뀌어 나온 개수.
export function scanXss(id, who, pages) {
  for (const p of pages) {
    out(`### ${id} XSS 글 검사: ${label(who)}, ${p.kind} GET ${p.path}`);
    out('```');
    out(`상태 ${p.status}, 응답 크기 ${p.bytes}바이트`);
    for (const [raw, esc] of XSS) {
      out(`${JSON.stringify(raw)}: 그대로 ${count(p.text, raw)}개, HTML로 바뀐 것 ${count(p.text, esc)}개, \\u003c로 바뀐 것 ${count(p.text, raw.replace(/</g, '\\u003c').replace(/>/g, '\\u003e'))}개`);
      for (const c of contexts(p.text, raw, 3)) out(`  [그대로] …${c}…`);
    }
    out(p.kind === 'HTML' ? '기대: HTML에 그대로 나온 것 0개' : '참고: RSC 응답(text/x-component)은 HTML이 아닌 데이터라, 글이 그대로 있어도 브라우저가 실행하지 않음');
    out('```');
    out('');
  }
}

// 배포 JS에서 서버 동작 id를 찾는다.
export async function findAction(who, path, name) {
  const headers = who ? { Cookie: who.cookie } : {};
  const html = await (await fetch(`${DEPLOY}${path}`, { headers })).text();
  const srcs = [...new Set([...html.matchAll(/src="(\/_next\/[^"]+\.js)"/g)].map((m) => m[1]))];
  const re = new RegExp(`createServerReference[^(]{0,4}\\(\\s*"([0-9a-f]{40,})"[^;]{0,1500}?"${name}"`);
  for (const s of srcs) {
    const m = (await (await fetch(`${DEPLOY}${s}`)).text()).match(re);
    if (m) return m[1];
  }
  return null;
}

// 서버 동작을 직접 부른다. 인수는 JSON 배열 본문으로 보낸다.
export async function callAction(who, path, actionId, args, extraHeaders) {
  const headers = { 'Next-Action': actionId, 'Content-Type': 'text/plain;charset=UTF-8', Accept: 'text/x-component', ...extraHeaders };
  if (who) headers.Cookie = who.cookie;
  const r = await fetch(`${DEPLOY}${path}`, { method: 'POST', headers, redirect: 'manual', body: JSON.stringify(args) });
  const text = await r.text();
  return { status: r.status, redirect: r.headers.get('x-action-redirect') ?? '', text: text.replace(/\s+/g, ' ').slice(0, 300) };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
