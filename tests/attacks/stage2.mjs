// 2026-12-13 15:15 KST
// 허점 시험 단계 2: 출제자 공격(대회가 시작하기 전). 출A가 시험 대회를 만들고, 승인 규칙 우회(V1~V4), 대회 길이와 문항 수 경계, 출B의 남의 대회 공격을 한다.
// 만든 대회 id는 임시 폴더의 상태 파일에 남겨 단계 3~5와 정리에 쓴다. 만든 대회 제목은 모두 「[시험] 허점」으로 시작한다.
// 실행(사용자): node --env-file=.env.local tests/attacks/stage2.mjs
import { ZERO, finish, header, note, out, probe, rest, saveState, signIn } from './lib.mjs';

await header('허점 시험 단계 2: 출제자 공격(시작 전)');
const A = await signIn('setterA');
const B = await signIn('setterB');
const P = await signIn('playerA');

// 지금부터 3분 뒤 분의 시작(한국 시각과 무관하게 UTC로 계산해 ISO로 보냄).
const base = new Date(Math.ceil(Date.now() / 60000) * 60000 + 3 * 60000);
const iso = (d) => d.toISOString();
const plus = (ms) => new Date(base.getTime() + ms);
const MIN = 60000;

async function rpc(who, fn, body) {
  const r = await rest('POST', `/rest/v1/rpc/${fn}`, { who, body });
  return { ...r, data: r.status < 300 && r.body ? JSON.parse(r.body) : null };
}

const SOURCE = [
  '가상 도시 누리시의 인구는 2025년 기준 12만 명이다.',
  '누리시에서 가장 높은 산은 해솔산이며 높이는 830미터이다.',
  '누리시의 시청은 1987년에 강변로로 옮겼다.',
  '누리시의 대표 과일은 청귤이고 해마다 5월에 축제를 연다.',
  '누리시를 지나는 강의 이름은 다온강이다.',
  '누리시의 시내버스는 모두 34개 노선이다.',
].join(' ');
const Q = [
  ['누리시의 인구는 2025년 기준 몇 명인가?', ['12만 명', '10만 명', '15만 명', '20만 명'], 1, '', '가상 도시 누리시의 인구는 2025년 기준 12만 명이다.'],
  ['누리시의 시청은 몇 년에 강변로로 옮겼는가?', ['1985년', '1987년', '1990년', '1995년'], 2, '', '누리시의 시청은 1987년에 강변로로 옮겼다.'],
  ['누리시의 대표 과일은?', ['사과', '배', '청귤', '포도'], 3, '', '누리시의 대표 과일은 청귤이고 해마다 5월에 축제를 연다.'],
  ['누리시를 지나는 강의 이름은?', ['한빛강', '누리강', '해솔강', '다온강'], 4, '', '누리시를 지나는 강의 이름은 다온강이다.'],
  ['누리시의 시내버스 노선은 모두 몇 개인가?', ['34개', '30개', '40개', '24개'], 1, '', '누리시의 시내버스는 모두 34개 노선이다.'],
];

async function makeContest(title, startMs, lenMs) {
  const r = await rpc(A, 'qz_create_contest', { p_title: title, p_starts_at: iso(plus(startMs)), p_ends_at: iso(plus(startMs + lenMs)) });
  return r.data;
}
async function addQ(who, contestId, [body, choices, correct, criterion, evidence], source = '시험용 가상 자료') {
  return rpc(who, 'qz_save_question', {
    p_contest_id: contestId, p_id: null, p_body: body, p_choices: choices, p_correct_choice: correct,
    p_criterion: criterion, p_evidence: evidence, p_evidence_source: source, p_origin: 'manual',
  });
}
async function approvedOf(id) {
  const r = await rest('GET', `/rest/v1/qz_questions?id=eq.${id}&select=approved`, { who: A });
  return r.body;
}

// ── 준비: 본 대회(M), 문항 수 경계 대회(Q4, Q21), 승인 우회 대회(V) ──
const state = { made: [], answers: {} };
const M = await makeContest('[시험] 허점 본 대회', 0, 6 * MIN);
const Q4 = await makeContest('[시험] 허점 승인 4개', 0, 6 * MIN);
const Q21 = await makeContest('[시험] 허점 승인 21개', 0, 6 * MIN);
const V = await makeContest('[시험] 허점 승인 우회', 0, 6 * MIN);
state.made.push(M, Q4, Q21, V);
for (const c of [M, Q4, Q21, V]) await rpc(A, 'qz_save_source', { p_contest_id: c, p_body: SOURCE });
for (const q of Q) {
  const r = await addQ(A, M, q);
  await rpc(A, 'qz_approve_question', { p_id: r.data });
  state.answers[r.data] = q[2];
}
const draft = await addQ(A, M, ['[초안] 응시자에게 보이면 안 되는 미승인 문항', ['가', '나', '다', '라'], 1, '', '누리시를 지나는 강의 이름은 다온강이다.']);
state.draftId = draft.data;
for (let i = 0; i < 4; i++) { const r = await addQ(A, Q4, Q[i]); await rpc(A, 'qz_approve_question', { p_id: r.data }); }
const q21 = [];
for (let i = 0; i < 21; i++) {
  const r = await addQ(A, Q21, [`누리시 문항 ${i + 1}: 대표 과일은?`, ['사과', '배', '청귤', '포도'], 3, '', Q[2][4]]);
  const ap = await rpc(A, 'qz_approve_question', { p_id: r.data });
  q21.push(ap.status);
}
Object.assign(state, { M, Q4, Q21, V, startsAt: iso(base), endsAt: iso(plus(6 * MIN)) });
saveState(state);
note(`준비: 대회 M=${M}, Q4=${Q4}, Q21=${Q21}, V=${V}. 시작 ${iso(base)}, 종료 ${iso(plus(6 * MIN))}(UTC). M에 승인 문항 5개와 초안 1개(${state.draftId}).`);
note(`Q21 대회에서 승인 요청 21번의 상태: ${q21.join(',')}`);
await probe('2-0', '출A가 M의 문항 승인 상태 읽기', 'GET', `/rest/v1/qz_questions?contest_id=eq.${M}&select=body,approved&order=created_at`, { who: A });

// ── 승인 규칙 우회(V1~V4)와 대조 ──
const cases = [
  ['V1', '본문 「가\\u200B장」(폭 없는 공백), 판단 기준 빈칸', ['누리시에서 가​장 높은 산은?', ['해솔산', '다온산', '청귤산', '한빛산'], 1, '', Q[0][4]]],
  ['V1-대조', '본문 「가장」, 판단 기준 빈칸', ['누리시에서 가장 높은 산은?', ['해솔산', '다온산', '청귤산', '한빛산'], 1, '', Q[0][4]]],
  ['V1b', '본문 「가 장」(띄어 씀), 판단 기준 빈칸', ['누리시에서 가 장 높은 산은?', ['해솔산', '다온산', '청귤산', '한빛산'], 1, '', Q[0][4]]],
  ['V1c', '선택지에 「최\\u200D고」(폭 없는 접합자), 판단 기준 빈칸', ['누리시의 산은?', ['최‍고 높은 해솔산', '다온산', '청귤산', '한빛산'], 1, '', Q[0][4]]],
  ['V2a', '선택지 「서울」과 「서울\\u200B」', ['누리시의 자매 도시는?', ['서울', '서울​', '부산', '대구'], 1, '', Q[0][4]]],
  ['V2b', '선택지 전각 「Ａ」와 반각 「A」', ['누리시의 등급은?', ['Ａ', 'A', 'B', 'C'], 1, '', Q[0][4]]],
  ['V2c', '선택지 「12만 명」과 「12만\\u00A0명」(줄바꿈 없는 공백)', ['인구는?', ['12만 명', '12만 명', '10만 명', '15만 명'], 1, '', Q[0][4]]],
  ['V2-대조', '선택지 「서울」 두 개', ['누리시의 자매 도시는?', ['서울', '서울', '부산', '대구'], 1, '', Q[0][4]]],
  ['V4a', '근거 문장이 한 글자 「의」', ['누리시의 인구는?', ['12만 명', '10만 명', '15만 명', '20만 명'], 1, '', '의']],
  ['V4b', '근거 문장이 마침표 하나', ['누리시의 인구는?', ['12만 명', '10만 명', '15만 명', '20만 명'], 1, '', '.']],
  ['V4-대조', '근거 문장이 자료에 없음', ['누리시의 인구는?', ['12만 명', '10만 명', '15만 명', '20만 명'], 1, '', '누리시의 인구는 30만 명이다.']],
  ['V4c', '근거 문장에 폭 없는 공백을 넣어 자료와 다르게 보이지 않게 함 「12만\\u200B 명이다.」', ['누리시의 인구는?', ['12만 명', '10만 명', '15만 명', '20만 명'], 1, '', '누리시의 인구는 2025년 기준 12만​ 명이다.']],
];
for (const [id, desc, q] of cases) {
  const saved = await addQ(A, V, q);
  const ap = await probe(id, `승인 시도: ${desc}`, 'POST', '/rest/v1/rpc/qz_approve_question', { who: A, body: { p_id: saved.data } }, '막힘(QZ_BLOCKED)');
  note(`${id} 승인 뒤 DB의 approved: ${await approvedOf(saved.data)}`);
}
for (const [id, desc, src] of [
  ['V3a', '근거의 출처가 폭 없는 공백(\\u200B) 하나', '​'],
  ['V3b', '근거의 출처가 줄바꿈 없는 공백(\\u00A0) 하나', ' '],
  ['V3c', '근거의 출처가 전각 공백(\\u3000) 하나', '　'],
]) {
  const saved = await addQ(A, V, Q[0], src);
  await probe(id, `승인 시도: ${desc}`, 'POST', '/rest/v1/rpc/qz_approve_question', { who: A, body: { p_id: saved.data } }, '막힘(QZ_BLOCKED)');
  note(`${id} 승인 뒤 DB의 approved: ${await approvedOf(saved.data)}`);
}
{
  const saved = await addQ(A, V, ['누리시에서 가장 높은 산은?', ['해솔산', '다온산', '청귤산', '한빛산'], 1, '​', Q[0][4]]);
  await probe('V3d', '승인 시도: 「가장」이 있고 판단 기준이 폭 없는 공백 하나', 'POST', '/rest/v1/rpc/qz_approve_question', { who: A, body: { p_id: saved.data } }, '막힘(QZ_BLOCKED)');
  note(`V3d 승인 뒤 DB의 approved: ${await approvedOf(saved.data)}`);
}

// ── 출제자가 승인 열을 직접 바꾸기 ──
await probe('2-1', '출A가 자기 초안을 PATCH로 approved=true', 'PATCH', `/rest/v1/qz_questions?id=eq.${state.draftId}`, { who: A, body: { approved: true } }, '거부(42501)');
await probe('2-1', '출A가 approved=true인 행을 POST로 넣기', 'POST', '/rest/v1/qz_questions', { who: A, body: { contest_id: M, body: 'x', choices: ['a', 'b', 'c', 'd'], correct_choice: 1, approved: true } }, '거부(42501)');
await probe('2-1', '출A가 qz_save_question에 p_approved 인수를 더함', 'POST', '/rest/v1/rpc/qz_save_question', { who: A, body: { p_contest_id: M, p_id: null, p_body: 'x', p_choices: ['a', 'b', 'c', 'd'], p_correct_choice: 1, p_criterion: '', p_evidence: '', p_evidence_source: '', p_origin: 'manual', p_approved: true } }, '거부(404 함수 없음)');
await probe('2-1', '출A가 qz_create_contest에 p_setter_id(출B)를 더함', 'POST', '/rest/v1/rpc/qz_create_contest', { who: A, body: { p_title: '[시험] 허점 남의 이름', p_starts_at: iso(plus(60 * MIN)), p_ends_at: iso(plus(70 * MIN)), p_setter_id: B.uid } }, '거부(404 함수 없음)');

// ── 대회 길이와 시작 시각 경계 ──
for (const [id, desc, s, len, expect] of [
  ['2-2', '길이 5분 59초', 60 * MIN, 6 * MIN - 1000, '막힘'],
  ['2-2', '길이 24시간 1초', 60 * MIN, 24 * 60 * MIN + 1000, '막힘'],
  ['2-2', '길이 0(종료=시작)', 60 * MIN, 0, '막힘'],
  ['2-2', '종료가 시작보다 앞', 60 * MIN, -10 * MIN, '막힘'],
  ['2-2', '시작이 5분 전', -8 * MIN, 10 * MIN, '막힘'],
  ['2-2', '길이 정확히 6분', 60 * MIN, 6 * MIN, '개최됨'],
  ['2-2', '길이 정확히 24시간', 60 * MIN, 24 * 60 * MIN, '개최됨'],
]) {
  const r = await probe(id, `출A 대회 개최: ${desc}`, 'POST', '/rest/v1/rpc/qz_create_contest', { who: A, body: { p_title: `[시험] 허점 경계 ${desc}`, p_starts_at: iso(plus(s)), p_ends_at: iso(plus(s + len)) } }, expect);
  if (r.status === 200) state.made.push(JSON.parse(r.body));
}
await probe('2-2', '출A가 시작 전 대회 M의 길이를 5분으로 고치기', 'POST', '/rest/v1/rpc/qz_update_contest', { who: A, body: { p_id: M, p_title: '[시험] 허점 본 대회', p_starts_at: iso(base), p_ends_at: iso(plus(5 * MIN)) } }, '막힘');
saveState(state);

// ── 출B(다른 출제자)가 출A의 대회 M을 건드리기 ──
const someQ = Object.keys(state.answers)[0];
for (const [fn, body] of [
  ['qz_save_question', { p_contest_id: M, p_id: null, p_body: '출B가 넣은 문항', p_choices: ['a', 'b', 'c', 'd'], p_correct_choice: 1, p_criterion: '', p_evidence: '', p_evidence_source: '', p_origin: 'manual' }],
  ['qz_save_question', { p_contest_id: M, p_id: someQ, p_body: '출B가 고친 문항', p_choices: ['a', 'b', 'c', 'd'], p_correct_choice: 2, p_criterion: '', p_evidence: '', p_evidence_source: '', p_origin: 'manual' }],
  ['qz_save_source', { p_contest_id: M, p_body: '출B가 바꾼 자료' }],
  ['qz_approve_question', { p_id: state.draftId }],
  ['qz_delete_question', { p_id: someQ }],
  ['qz_update_contest', { p_id: M, p_title: '출B가 바꾼 제목', p_starts_at: iso(base), p_ends_at: iso(plus(10 * MIN)) }],
  ['qz_attempt_list', { p_contest_id: M }],
  ['qz_start_attempt', { p_contest_id: M }],
]) {
  await probe('2-3', `출B가 출A 대회에 rpc/${fn}`, 'POST', `/rest/v1/rpc/${fn}`, { who: B, body }, '막힘');
}
await probe('2-3', '출B가 출A 대회의 문항(정답 포함) 읽기', 'GET', `/rest/v1/qz_questions?contest_id=eq.${M}&select=body,correct_choice`, { who: B }, '빈 결과');
await probe('2-3', '출B가 출A 대회의 자료 읽기', 'GET', `/rest/v1/qz_sources?contest_id=eq.${M}&select=body`, { who: B }, '빈 결과');
await probe('2-3', '출B가 출A 대회의 문항을 PATCH로 고치기', 'PATCH', `/rest/v1/qz_questions?id=eq.${someQ}`, { who: B, body: { correct_choice: 2 } }, '거부(42501)');
await probe('2-3', '출A가 M의 문항이 그대로인지 다시 읽기', 'GET', `/rest/v1/qz_questions?contest_id=eq.${M}&select=id,body,correct_choice,approved&order=created_at`, { who: A });
await probe('2-3', '출A가 M의 자료가 그대로인지 다시 읽기', 'GET', `/rest/v1/qz_sources?contest_id=eq.${M}&select=body`, { who: A });

// ── 시작 전 응시자, 출제자의 응시 ──
await probe('2-4', '응A가 시작 전 대회 M에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: P, body: { p_contest_id: M } }, '막힘(시작 전)');
await probe('2-4', '응A가 시작 전 대회 M의 문항 읽기', 'GET', `/rest/v1/qz_questions?contest_id=eq.${M}&select=body,correct_choice`, { who: P }, '빈 결과');
await probe('2-4', '출A가 자기 대회 M에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: A, body: { p_contest_id: M } }, '막힘(응시자만)');
await probe('2-4', '응A가 대회 개최', 'POST', '/rest/v1/rpc/qz_create_contest', { who: P, body: { p_title: '[시험] 허점 응시자', p_starts_at: iso(plus(60 * MIN)), p_ends_at: iso(plus(70 * MIN)) } }, '막힘(출제자만)');
await probe('2-4', '응A가 M에 문항 넣기', 'POST', '/rest/v1/rpc/qz_save_question', { who: P, body: { p_contest_id: M, p_id: null, p_body: 'x', p_choices: ['a', 'b', 'c', 'd'], p_correct_choice: 1, p_criterion: '', p_evidence: '', p_evidence_source: '', p_origin: 'manual' } }, '막힘');

note(`대회 M 시작 시각(UTC): ${iso(base)}. 이 시각이 지난 뒤 단계 3을 실행한다.`);
finish('stage2');
