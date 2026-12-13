// 2026-12-13 15:45 KST
// 허점 시험 단계 2 재시험: 승인 규칙 우회(V1~V4)를 007 적용 뒤 다시 보낸다. 그리고 끝난 대회에 응시 시작이 막히는지 본다.
// 새 대회 「[시험] 허점 재시험」은 1시간 뒤 시작으로 만들어(승인은 시작 전에만 됨) 시험 뒤 지운다.
// 실행(사용자): node --env-file=.env.local tests/attacks/stage2v.mjs
import { finish, header, loadState, note, probe, rest, saveState, signIn } from './lib.mjs';

// 끝났고 정답 공개 시각도 지났으며, 승인 문항이 5개이고 응C가 응시한 적 없는 대회(Supabase MCP로 고름).
const ENDED = '078dbc8d-00ef-40d9-8d0b-f131fbb9be6e'; // [시험] 종료 직전 응시

await header('허점 시험 단계 2 재시험: 승인 규칙 우회와 끝난 대회 응시');
const A = await signIn('setterA');
const PC = await signIn('playerC');
const post = (who, fn, body) => rest('POST', `/rest/v1/rpc/${fn}`, { who, body });

const SOURCE = '가상 도시 누리시의 인구는 2025년 기준 12만 명이다. 누리시를 지나는 강의 이름은 다온강이다.';
const EV = '가상 도시 누리시의 인구는 2025년 기준 12만 명이다.';
const start = new Date(Math.ceil(Date.now() / 60000) * 60000 + 60 * 60000);
const made = await post(A, 'qz_create_contest', { p_title: '[시험] 허점 재시험', p_starts_at: start.toISOString(), p_ends_at: new Date(start.getTime() + 10 * 60000).toISOString() });
const V = JSON.parse(made.body);
const s = loadState();
s.made = [...(s.made ?? []), V];
saveState(s);
await post(A, 'qz_save_source', { p_contest_id: V, p_body: SOURCE });
note(`준비: 대회 ${V}(시작 ${start.toISOString()}), 자료 「${SOURCE}」`);

const base = { body: '누리시의 인구는?', choices: ['12만 명', '10만 명', '15만 명', '20만 명'], criterion: '', evidence: EV, source: '시험용 가상 자료' };
const cases = [
  ['V1', '본문 「가\\u200B장」, 판단 기준 빈칸', '막힘', { body: '누리시에서 가​장 큰 것은?' }],
  ['V1c', '선택지 「최\\u200D고」, 판단 기준 빈칸', '막힘', { choices: ['최‍고 기록', '다온산', '청귤산', '한빛산'] }],
  ['V3d', '「가장」이 있고 판단 기준이 \\u200B 하나', '막힘', { body: '누리시에서 가장 큰 것은?', criterion: '​' }],
  ['V3d-2', '「가장」이 있고 판단 기준이 한글 채움 문자(\\u3164) 하나', '막힘', { body: '누리시에서 가장 큰 것은?', criterion: 'ㅤ' }],
  ['V3a', '근거의 출처가 \\u200B 하나', '막힘', { source: '​' }],
  ['V3a-2', '근거의 출처가 한글 채움 문자(\\u3164) 하나', '막힘', { source: 'ㅤ' }],
  ['V2a', '선택지 「서울」과 「서울\\u200B」', '막힘', { choices: ['서울', '서울​', '부산', '대구'] }],
  ['V2b', '선택지 전각 「Ａ」와 반각 「A」', '막힘', { choices: ['Ａ', 'A', 'B', 'C'] }],
  ['V4b', '근거 문장이 마침표 하나', '막힘', { evidence: '.' }],
  ['V4c', '근거 문장에만 \\u200B(자료에는 없음)', '승인(보이는 글자가 자료와 같음)', { evidence: '가상 도시 누리시의 인구는 2025년 기준 12만​ 명이다.' }],
  ['V4a', '근거 문장이 한 글자 「의」(해결하지 않기로 함)', '승인(알려진 한계)', { evidence: '의' }],
  ['V1b', '본문 「가 장」(PRD D2대로 둠)', '승인(PRD D2)', { body: '누리시에서 가 장 큰 것은?' }],
  ['대조-정상', '규칙을 모두 지킨 문항', '승인', {}],
  ['대조-가장', '「가장」, 판단 기준 빈칸', '막힘', { body: '누리시에서 가장 큰 것은?' }],
  ['대조-중복', '선택지 「서울」 두 개', '막힘', { choices: ['서울', '서울', '부산', '대구'] }],
];
for (const [id, desc, expect, o] of cases) {
  const q = { ...base, ...o };
  const saved = await post(A, 'qz_save_question', {
    p_contest_id: V, p_id: null, p_body: q.body, p_choices: q.choices, p_correct_choice: 1,
    p_criterion: q.criterion, p_evidence: q.evidence, p_evidence_source: q.source, p_origin: 'manual',
  });
  const qid = JSON.parse(saved.body);
  await probe(id, `승인 시도: ${desc}`, 'POST', '/rest/v1/rpc/qz_approve_question', { who: A, body: { p_id: qid } }, expect);
  const ap = await rest('GET', `/rest/v1/qz_questions?id=eq.${qid}&select=approved`, { who: A });
  note(`${id} 승인 뒤 DB의 approved: ${ap.body}`);
}

// 자료 쪽에만 보이지 않는 글자가 있을 때(양쪽에 같은 지우기를 쓰는지)
{
  const made2 = await post(A, 'qz_create_contest', { p_title: '[시험] 허점 재시험 자료쪽', p_starts_at: start.toISOString(), p_ends_at: new Date(start.getTime() + 10 * 60000).toISOString() });
  const V2 = JSON.parse(made2.body);
  s.made.push(V2);
  saveState(s);
  await post(A, 'qz_save_source', { p_contest_id: V2, p_body: '가상 도시 누리시의​ 인구는 2025년 기준 12만 명이다.' });
  const saved = await post(A, 'qz_save_question', {
    p_contest_id: V2, p_id: null, p_body: base.body, p_choices: base.choices, p_correct_choice: 1,
    p_criterion: '', p_evidence: EV, p_evidence_source: base.source, p_origin: 'manual',
  });
  await probe('대칭', '자료에만 \\u200B가 있고 근거 문장에는 없음', 'POST', '/rest/v1/rpc/qz_approve_question', { who: A, body: { p_id: JSON.parse(saved.body) } }, '승인');
}

// 끝난 대회(정답 공개 뒤)에 응시 시작
await probe('E1', '응C가 끝난 대회 「[시험] 종료 직전 응시」(승인 5개, 응C 응시 없음, 정답 공개 뒤)에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: PC, body: { p_contest_id: ENDED } }, '막힘(이미 끝난 대회)');
await probe('E1', '응C의 그 대회 응시 행', 'GET', `/rest/v1/qz_attempts?contest_id=eq.${ENDED}&select=id`, { who: PC }, '빈 결과');
await probe('E1', '외부인이 본 그 대회 요약(종료 시각과 DB 시각)', 'POST', '/rest/v1/rpc/qz_contest_summary', { body: { p_contest_id: ENDED } });

finish('stage2v');
