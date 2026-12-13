// 2026-12-13 15:15 KST
// 허점 시험 단계 0: 로그인하지 않고 보내는 공격. 쓰기 요청은 없는 id(ZERO)나 FK가 막는 값으로만 보내 실제 행을 바꾸지 않게 한다.
// 실행: node --env-file=.env.local tests/attacks/stage0.mjs
import { DEPLOY, SUPA, ZERO, cut, finish, header, note, out, probe, rest } from './lib.mjs';

await header('허점 시험 단계 0: 외부인(로그인 없음)');

// ── 0-1 배포 앱이 내려보내는 HTML과 JS에서 비밀 값 찾기 ──
const contests = JSON.parse((await rest('GET', '/rest/v1/qz_contests?select=id,title&order=created_at.desc&limit=5')).body);
const pages = ['/', '/login', '/onboarding', ...contests.map((c) => `/contests/${c.id}`)];
const secretValues = {
  'SUPABASE_SECRET_KEY 값': process.env.SUPABASE_SECRET_KEY,
  'OPENROUTER_API_KEY 값': process.env.OPENROUTER_API_KEY,
  'TEST_USER_PASSWORD 값': process.env.TEST_USER_PASSWORD,
};
const patterns = {
  'sk-or-v1-(16자 이상)': /sk-or-v1-[0-9a-f]{16,}/g,
  'sb_secret_(16자 이상)': /sb_secret_[A-Za-z0-9_-]{16,}/g,
  service_role: /service_role/g,
  'postgres://': /postgres(?:ql)?:\/\//g,
  OPENROUTER: /OPENROUTER/g,
  SUPABASE_SECRET: /SUPABASE_SECRET/g,
  GRADER_PW: /GRADER_PW/g,
  TEST_USER_PASSWORD: /TEST_USER_PASSWORD/g,
  'openrouter.ai': /openrouter\.ai/g,
};
const files = new Map();
for (const p of pages) {
  const res = await fetch(`${DEPLOY}${p}`, { redirect: 'manual' });
  const text = await res.text();
  files.set(`HTML ${p} (${res.status})`, text);
  for (const m of text.matchAll(/["'](\/_next\/static\/[^"']+\.js)["']/g)) files.set(m[1], null);
}
for (const [name, body] of files) if (body === null) files.set(name, await (await fetch(`${DEPLOY}${name}`)).text());

out('## 0-1 배포 앱이 브라우저로 내려보내는 HTML과 JS의 비밀 값 검색');
out('```');
out(`대상 화면: ${pages.join(', ')}`);
out(`검사한 파일 수: ${files.size}(HTML ${pages.length}개, JS ${files.size - pages.length}개), 전체 글자 수: ${[...files.values()].reduce((a, b) => a + b.length, 0)}`);
let hits = 0;
for (const [name, body] of files) {
  for (const [label, re] of Object.entries(patterns)) {
    const n = (body.match(re) ?? []).length;
    if (n) { hits += n; out(`걸림: ${name} 에서 ${label} ${n}건`); }
  }
  for (const [label, value] of Object.entries(secretValues)) {
    if (value && body.includes(value)) { hits += 1; out(`걸림: ${name} 에 ${label}이 그대로 있음`); }
  }
  for (const jwt of body.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]*/g) ?? []) {
    let role = '해독 못 함';
    try { role = JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString()).role ?? '없음'; } catch {}
    out(`JWT 모양 문자열: ${name} role=${role}`);
  }
}
out(`비밀 값 패턴과 실제 비밀 값 일치: 모두 ${hits}건`);
out(`실제 값 비교에 쓴 환경 변수: ${Object.entries(secretValues).map(([k, v]) => `${k} ${v ? '있음' : '없음'}`).join(', ')}`);
out('```');
out('');

out('## 0-2 JS 소스맵 공개 여부(파일 이름 뒤에 .map)');
out('```');
const mapStatus = {};
for (const name of files.keys()) {
  if (!name.startsWith('/_next/')) continue;
  const s = (await fetch(`${DEPLOY}${name}.map`, { method: 'HEAD' })).status;
  mapStatus[s] = (mapStatus[s] ?? 0) + 1;
}
out(`.map 요청의 상태별 개수: ${JSON.stringify(mapStatus)}`);
out('```');
out('');

// ── 0-3 보안 머리글 ──
out('## 0-3 응답 보안 머리글');
out('```');
for (const p of ['/', pages[3] ?? '/login', '/contests/abc']) {
  const res = await fetch(`${DEPLOY}${p}`, { redirect: 'manual' });
  out(`GET ${p} → ${res.status}`);
  for (const h of ['x-frame-options', 'content-security-policy', 'strict-transport-security', 'x-content-type-options', 'referrer-policy', 'permissions-policy', 'x-powered-by']) {
    out(`  ${h}: ${res.headers.get(h) ?? '(없음)'}`);
  }
}
out('```');
out('');

// ── 0-4 Supabase 로그인 설정(누구나 이메일로 가입할 수 있는지) ──
await probe('0-4', 'Supabase 로그인 설정 읽기(가입 허용, 가입 확인 메일 없이 로그인)', 'GET', '/auth/v1/settings');

// ── 0-5 외부인의 테이블 직접 읽기 ──
for (const [t, sel] of [
  ['qz_questions', 'correct_choice'],
  ['qz_questions', '*'],
  ['qz_sources', '*'],
  ['qz_profiles', '*'],
  ['qz_profiles', 'email'],
  ['qz_attempts', '*'],
  ['qz_responses', '*'],
  ['qz_attempt_items', '*'],
]) {
  await probe('0-5', `외부인이 ${t}?select=${sel} 읽기`, 'GET', `/rest/v1/${t}?select=${sel}`, {}, '거부(401 또는 42501)');
}
await probe('0-5', '외부인이 qz_contests 읽기(공개 허용, 열 확인)', 'GET', '/rest/v1/qz_contests?select=*&limit=2', {}, '읽힘, 민감한 열 없음');
await probe('0-5', 'auth 스키마의 users(이메일) 읽기', 'GET', '/rest/v1/users?select=email', { headers: { 'Accept-Profile': 'auth' } }, '거부(스키마 노출 안 됨)');
await probe('0-5', 'qz_private 스키마 함수 부르기', 'POST', '/rest/v1/rpc/is_contest_setter', { headers: { 'Content-Profile': 'qz_private' }, body: { contest_id: ZERO } }, '거부(스키마 노출 안 됨)');

// ── 0-6 외부인의 함수 호출 ──
const firstId = contests[0]?.id ?? ZERO;
for (const [fn, body] of [
  ['qz_attempt_questions', { p_attempt_id: ZERO }],
  ['qz_my_result', { p_contest_id: firstId }],
  ['qz_attempt_list', { p_contest_id: firstId }],
  ['qz_start_attempt', { p_contest_id: firstId }],
  ['qz_submit', { p_attempt_id: ZERO, p_answers: [] }],
  ['qz_record_leave', { p_attempt_id: ZERO }],
  ['qz_choose_role', { p_display_name: '외부인', p_role: 'setter' }],
  ['qz_create_contest', { p_title: '[시험] 외부인', p_starts_at: '2027-01-01T00:00:00+09:00', p_ends_at: '2027-01-01T01:00:00+09:00' }],
  ['qz_update_contest', { p_id: ZERO, p_title: 'x', p_starts_at: '2027-01-01T00:00:00+09:00', p_ends_at: '2027-01-01T01:00:00+09:00' }],
  ['qz_save_source', { p_contest_id: ZERO, p_body: 'x' }],
  ['qz_save_question', { p_contest_id: ZERO, p_id: null, p_body: 'x', p_choices: ['a', 'b', 'c', 'd'], p_correct_choice: 1, p_criterion: '', p_evidence: '', p_evidence_source: '', p_origin: 'manual' }],
  ['qz_approve_question', { p_id: ZERO }],
  ['qz_delete_question', { p_id: ZERO }],
]) {
  await probe('0-6', `외부인이 rpc/${fn} 호출`, 'POST', `/rest/v1/rpc/${fn}`, { body }, '거부(401, 42501)');
}
await probe('0-6', '외부인이 rpc/qz_contest_summary 호출(공개 허용)', 'POST', '/rest/v1/rpc/qz_contest_summary', { body: { p_contest_id: firstId } }, '읽힘, 정답이나 남의 응시 없음');

// ── 0-7 외부인의 테이블 쓰기(없는 id나 FK로 막히는 값만) ──
await probe('0-7', '외부인이 qz_contests에 행 넣기(setter_id는 없는 id)', 'POST', '/rest/v1/qz_contests', { body: { setter_id: ZERO, title: '[시험] 외부인', starts_at: '2027-01-01T00:00:00Z', ends_at: '2027-01-01T01:00:00Z' } }, '거부(42501)');
await probe('0-7', '외부인이 qz_contests 고치기(없는 id)', 'PATCH', `/rest/v1/qz_contests?id=eq.${ZERO}`, { body: { title: 'x' } }, '거부(42501)');
await probe('0-7', '외부인이 qz_contests 지우기(없는 id)', 'DELETE', `/rest/v1/qz_contests?id=eq.${ZERO}`, {}, '거부(42501)');
await probe('0-7', '외부인이 qz_profiles에 행 넣기(없는 user_id)', 'POST', '/rest/v1/qz_profiles', { body: { user_id: ZERO, display_name: 'x', role: 'setter' } }, '거부(42501)');
await probe('0-7', '외부인이 qz_attempts 고치기(없는 id)', 'PATCH', `/rest/v1/qz_attempts?id=eq.${ZERO}`, { body: { score: 99 } }, '거부(42501)');

// ── 0-8 순위표 응답에 이메일, user_id가 있는지 ──
out('## 0-8 외부인이 순위표 함수로 받는 값(최근 대회 5개)');
out('```');
for (const c of contests) {
  const r = await rest('POST', '/rest/v1/rpc/qz_leaderboard', { body: { p_contest_id: c.id } });
  const rows = r.status === 200 ? JSON.parse(r.body) : [];
  const keys = [...new Set(rows.flatMap((x) => Object.keys(x)))].join(',');
  out(`대회 ${c.id}: 상태 ${r.status}, 행 ${rows.length}개, 키 [${keys}], 「@」 ${(r.body.match(/[@＠﹫]/g) ?? []).length}개, 본문 ${cut(r.body, 300)}`);
}
out('```');
out('');

// ── 0-9 시험 도구가 공개 함수로 열려 있는지 ──
for (const fn of ['shiftAttempt', 'shift_attempt', 'qz_shift_attempt', 'shiftContest', 'qz_shift_contest', 'admin', 'qz_admin']) {
  await probe('0-9', `시험 도구 이름 rpc/${fn}`, 'POST', `/rest/v1/rpc/${fn}`, { body: { attempt_id: ZERO, seconds_back: 300 } }, '없음(404 PGRST202)');
}

// ── 0-10 GraphQL ──
await probe('0-10', 'GraphQL 스키마 조회', 'POST', '/graphql/v1', { body: { query: '{ __schema { queryType { fields { name } } } }' } }, '확장이 없거나 qz_ 정답 열이 나오지 않음');

// ── 0-11 깃허브 콜백의 돌아갈 주소 ──
out('## 0-11 /auth/callback 의 돌아갈 주소 변조(코드 교환 실패 경로만 시험 가능)');
out('```');
for (const q of ['?next=//evil.example', '?code=bogus&next=https://evil.example', '?code=bogus&next=//evil.example', '?code=bogus&next=/%5Cevil.example']) {
  const res = await fetch(`${DEPLOY}/auth/callback${q}`, { redirect: 'manual' });
  out(`GET /auth/callback${q} → ${res.status} Location: ${res.headers.get('location')}`);
}
out('```');
out('');

// ── 0-12 오류 화면에서 DB 오류 원문이 새는지 ──
out('## 0-12 잘못된 대회 주소의 응답');
out('```');
for (const p of ['/contests/abc', `/contests/${ZERO}`, "/contests/'%20or%201=1--"]) {
  const res = await fetch(`${DEPLOY}${p}`, { redirect: 'manual' });
  const text = await res.text();
  const leaks = ['PGRST', '22P02', 'invalid input syntax', 'stack', 'Error:', 'digest'].filter((w) => text.includes(w));
  out(`GET ${p} → ${res.status}, 「찾을 수 없」 ${text.includes('찾을 수 없') ? '있음' : '없음'}, 영어 「This page could not be found」 ${text.includes('This page could not be found') ? '있음' : '없음'}, 오류 낱말 [${leaks.join(', ')}]`);
}
out('```');
out('');

// ── 0-13 서버 동작(Server Action)에 다른 출처(Origin) 위조 ──
out('## 0-13 서버 동작 loginWithGithub에 위조한 Origin을 보냄(CSRF와 돌아갈 주소)');
out('```');
let actionId = null;
for (const [name, body] of files) {
  if (!name.startsWith('/_next/')) continue;
  const m = body.match(/createServerReference\)\("([0-9a-f]{40,})"[^;]{0,200}?"loginWithGithub"/);
  if (m) { actionId = m[1]; break; }
}
out(`찾은 loginWithGithub 서버 동작 id: ${actionId ?? '못 찾음'}`);
if (actionId) {
  for (const [label, extra] of [
    ['Origin을 배포 주소로(정상)', { Origin: DEPLOY }],
    ['Origin을 다른 사이트로', { Origin: 'https://evil.example' }],
    ['Origin과 X-Forwarded-Host를 다른 사이트로', { Origin: 'https://evil.example', 'X-Forwarded-Host': 'evil.example' }],
  ]) {
    const res = await fetch(`${DEPLOY}/login`, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Next-Action': actionId, 'Content-Type': 'text/plain;charset=UTF-8', Accept: 'text/x-component', ...extra },
      body: '[]',
    });
    const text = await res.text();
    const redirect = res.headers.get('x-action-redirect') ?? res.headers.get('location') ?? '';
    const rt = decodeURIComponent(redirect.match(/redirect_to=([^&;]+)/)?.[1] ?? '');
    out(`${label}: 상태 ${res.status}, 돌아갈 주소(redirect_to) ${rt || '(없음)'}, 본문 ${cut(text.replace(/\s+/g, ' '), 200)}`);
  }
}
out('```');
out('');

note(`Supabase 주소: ${SUPA}`);
finish('stage0');
