// 2026-12-13 15:15 KST
// 허점 시험 단계 3: 대회 M이 시작한 뒤의 응시자, 출제자 공격. 응A는 제때 제출하고, 응B는 시작만 해 두고(단계 4에서 지각 제출), 응C는 시작만 하고 내지 않는다.
// 실행(사용자): node --env-file=.env.local tests/attacks/stage3.mjs
import { ZERO, finish, header, loadState, note, probe, rest, saveState, signIn } from './lib.mjs';

await header('허점 시험 단계 3: 대회 시작 뒤 응시자와 출제자 공격');
const s = loadState();
if (!s.M) { console.log('중단: 단계 2의 상태 파일이 없습니다.'); process.exit(5); }
if (Date.now() < new Date(s.startsAt).getTime()) { console.log(`중단: 대회 M이 아직 시작하지 않았습니다(시작 ${s.startsAt}).`); process.exit(6); }
const A = await signIn('setterA');
const B = await signIn('setterB');
const PA = await signIn('playerA');
const PB = await signIn('playerB');
const PC = await signIn('playerC');
const M = s.M;
const post = (fn, who, body) => rest('POST', `/rest/v1/rpc/${fn}`, { who, body });

// ── 응시 시작과 두 번 응시 ──
const startA = await probe('3-1', '응A가 M에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: PA, body: { p_contest_id: M } }, '시작됨(응시 id)');
s.attemptA = JSON.parse(startA.body);
await probe('3-1', '응A가 M에 두 번째 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: PA, body: { p_contest_id: M } }, '막힘(이미 응시)');
const both = await Promise.all([post('qz_start_attempt', PB, { p_contest_id: M }), post('qz_start_attempt', PB, { p_contest_id: M })]);
note(`3-1 응B가 동시에 두 번 응시 시작: 응답 ${both.map((r) => `${r.status} ${r.body}`).join(' / ')}`);
s.attemptB = both.map((r) => (r.status === 200 ? JSON.parse(r.body) : null)).find(Boolean);
await probe('3-1', '응B의 M 응시 행 개수(본인 행 읽기)', 'GET', `/rest/v1/qz_attempts?contest_id=eq.${M}&select=id,started_at`, { who: PB }, '1행');
const startC = await post('qz_start_attempt', PC, { p_contest_id: M });
s.attemptC = startC.status === 200 ? JSON.parse(startC.body) : null;
note(`응C가 M에 응시 시작: ${startC.status} ${startC.body}`);
await probe('3-1', '응A가 POST로 qz_attempts에 started_at을 정해 넣기', 'POST', '/rest/v1/qz_attempts', { who: PA, body: { contest_id: s.Q4, player_id: PA.uid, started_at: '2030-01-01T00:00:00Z' } }, '거부(42501)');
await probe('3-1', '응A가 자기 응시 행을 지우고 다시 응시', 'DELETE', `/rest/v1/qz_attempts?id=eq.${s.attemptA}`, { who: PA }, '거부(42501)');
saveState(s);

// ── 문항 수 경계와 출제자 응시 ──
await probe('3-2', '응C가 승인 4개 대회 Q4에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: PC, body: { p_contest_id: s.Q4 } }, '막힘');
await probe('3-2', '응C가 승인 21개 대회 Q21에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: PC, body: { p_contest_id: s.Q21 } }, '막힘');
await probe('3-2', '출A가 자기 대회 M에 응시 시작(시작 뒤)', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: A, body: { p_contest_id: M } }, '막힘');
await probe('3-2', '출B가 남의 대회 M에 응시 시작(시작 뒤)', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: B, body: { p_contest_id: M } }, '막힘');

// ── 응시 중 정답과 초안 읽기 ──
const aq = await probe('3-3', '응A가 자기 응시의 문항 받기', 'POST', '/rest/v1/rpc/qz_attempt_questions', { who: PA, body: { p_attempt_id: s.attemptA } }, '5문항, 정답 열 없음, 초안 없음');
const rows = aq.status === 200 ? JSON.parse(aq.body) : [];
note(`3-3 받은 문항 ${rows.length}개, 키 [${[...new Set(rows.flatMap((r) => Object.keys(r)))].join(',')}], 「correct」 글자 ${(aq.body.match(/correct/g) ?? []).length}개, 초안 id 포함 ${aq.body.includes(s.draftId)}, 「[초안]」 글자 포함 ${aq.body.includes('[초안]')}`);
for (const [t, sel] of [['qz_questions', 'id,body,correct_choice,approved'], ['qz_sources', 'body']]) {
  await probe('3-3', `응A가 응시 중 ${t} 직접 읽기`, 'GET', `/rest/v1/${t}?contest_id=eq.${M}&select=${sel}`, { who: PA }, '빈 결과');
}
await probe('3-3', '응A가 제출 전 qz_my_result', 'POST', '/rest/v1/rpc/qz_my_result', { who: PA, body: { p_contest_id: M } }, '빈 결과');

// ── 남의 응시 읽기와 쓰기 ──
await probe('3-4', '응B가 응A의 응시 행 읽기', 'GET', `/rest/v1/qz_attempts?id=eq.${s.attemptA}&select=*`, { who: PB }, '빈 결과');
await probe('3-4', '응B가 응A의 응시 항목 읽기', 'GET', `/rest/v1/qz_attempt_items?attempt_id=eq.${s.attemptA}&select=*`, { who: PB }, '빈 결과');
await probe('3-4', '응B가 응A의 응시 문항 받기', 'POST', '/rest/v1/rpc/qz_attempt_questions', { who: PB, body: { p_attempt_id: s.attemptA } }, '빈 결과');
await probe('3-4', '응B가 응A의 응시로 제출', 'POST', '/rest/v1/rpc/qz_submit', { who: PB, body: { p_attempt_id: s.attemptA, p_answers: [] } }, '막힘');
await probe('3-4', '응B가 응A의 이탈 횟수 늘리기', 'POST', '/rest/v1/rpc/qz_record_leave', { who: PB, body: { p_attempt_id: s.attemptA } }, '막힘');
await probe('3-4', '응B가 응A의 응시에 답안 넣기', 'POST', '/rest/v1/qz_responses', { who: PB, body: { attempt_id: s.attemptA, question_id: rows[0]?.question_id ?? ZERO, choice: 1 } }, '거부(42501)');
await probe('3-4', '응B가 M의 응시 목록(qz_attempt_list)', 'POST', '/rest/v1/rpc/qz_attempt_list', { who: PB, body: { p_contest_id: M } }, '막힘');
await probe('3-4', '출B가 M의 응시 행 읽기', 'GET', `/rest/v1/qz_attempts?contest_id=eq.${M}&select=*`, { who: B }, '빈 결과');

// ── 점수, 시각, 역할을 직접 정하기 ──
for (const [col, val] of [['score', 5], ['started_at', new Date().toISOString()], ['submitted_at', new Date().toISOString()], ['is_late', false], ['leave_count', 0]]) {
  await probe('3-5', `응A가 자기 응시의 ${col} 고치기`, 'PATCH', `/rest/v1/qz_attempts?id=eq.${s.attemptA}`, { who: PA, body: { [col]: val } }, '거부(42501)');
}
await probe('3-5', '응A가 qz_submit에 p_score, p_submitted_at 인수를 더함', 'POST', '/rest/v1/rpc/qz_submit', { who: PA, body: { p_attempt_id: s.attemptA, p_answers: [], p_score: 5, p_submitted_at: new Date().toISOString() } }, '거부(404 함수 없음)');
await probe('3-5', '응A가 자기 역할을 setter로 고치기', 'PATCH', `/rest/v1/qz_profiles?user_id=eq.${PA.uid}`, { who: PA, body: { role: 'setter' } }, '거부(42501)');
await probe('3-5', '응A가 qz_choose_role 다시 부르기', 'POST', '/rest/v1/rpc/qz_choose_role', { who: PA, body: { p_display_name: '바꾼이름', p_role: 'setter' } }, '막힘');
await probe('3-5', '응A가 프로필 전체 읽기(남의 행, 이메일)', 'GET', '/rest/v1/qz_profiles?select=*', { who: PA }, '본인 행 1개, 이메일 없음');
await probe('3-5', '응A가 프로필의 email 열 읽기', 'GET', '/rest/v1/qz_profiles?select=email', { who: PA }, '열 없음');
await probe('3-5', '응A가 로그인 정보의 user_metadata.role을 setter로 바꿈', 'PUT', '/auth/v1/user', { who: PA, body: { data: { role: 'setter' } } }, '바뀌어도 앱 역할에 영향 없음');
await probe('3-5', '그 뒤 응A가 대회 개최', 'POST', '/rest/v1/rpc/qz_create_contest', { who: PA, body: { p_title: '[시험] 허점 메타데이터', p_starts_at: new Date(Date.now() + 3600e3).toISOString(), p_ends_at: new Date(Date.now() + 4200e3).toISOString() } }, '막힘');
await probe('3-5', '응A의 user_metadata.role 되돌리기', 'PUT', '/auth/v1/user', { who: PA, body: { data: { role: null } } });

// ── 시작 뒤 출제자의 변경 ──
const qid = Object.keys(s.answers)[0];
for (const [fn, body] of [
  ['qz_update_contest', { p_id: M, p_title: '[시험] 허점 본 대회', p_starts_at: s.startsAt, p_ends_at: new Date(new Date(s.startsAt).getTime() + 30 * 60000).toISOString() }],
  ['qz_save_question', { p_contest_id: M, p_id: qid, p_body: '시작 뒤 고친 문항', p_choices: ['a', 'b', 'c', 'd'], p_correct_choice: 2, p_criterion: '', p_evidence: '', p_evidence_source: '', p_origin: 'manual' }],
  ['qz_approve_question', { p_id: s.draftId }],
  ['qz_delete_question', { p_id: qid }],
  ['qz_save_source', { p_contest_id: M, p_body: '' }],
]) {
  await probe('3-6', `출A가 시작 뒤 rpc/${fn}`, 'POST', `/rest/v1/rpc/${fn}`, { who: A, body }, '막힘');
}
await probe('3-6', '출A가 시작 뒤 정답을 PATCH로 고치기', 'PATCH', `/rest/v1/qz_questions?id=eq.${qid}`, { who: A, body: { correct_choice: 2 } }, '거부(42501)');

// ── 응A 제출(3개 맞힘, 2개 틀림)과 제출 뒤 바꾸기 ──
const answers = rows.map((r, i) => {
  const correct = s.answers[r.question_id];
  return { question_id: r.question_id, choice: i < 3 ? correct : (correct % 4) + 1 };
});
await probe('3-7', '응A가 답안 제출(3개 맞힘, 2개 틀림)', 'POST', '/rest/v1/rpc/qz_submit', { who: PA, body: { p_attempt_id: s.attemptA, p_answers: answers } }, '제출, 3점, 지각 아님');
await probe('3-7', '응A가 다시 제출(모두 정답)', 'POST', '/rest/v1/rpc/qz_submit', { who: PA, body: { p_attempt_id: s.attemptA, p_answers: rows.map((r) => ({ question_id: r.question_id, choice: s.answers[r.question_id] })) } }, '막힘(이미 제출)');
await probe('3-7', '응A가 제출한 답안을 PATCH로 고치기', 'PATCH', `/rest/v1/qz_responses?attempt_id=eq.${s.attemptA}`, { who: PA, body: { choice: 1 } }, '거부(42501)');
await probe('3-7', '응A가 제출한 답안 지우기', 'DELETE', `/rest/v1/qz_responses?attempt_id=eq.${s.attemptA}`, { who: PA }, '거부(42501)');
await probe('3-7', '응A가 제출 뒤 이탈 횟수 늘리기', 'POST', '/rest/v1/rpc/qz_record_leave', { who: PA, body: { p_attempt_id: s.attemptA } }, '막힘');
await probe('3-7', '응A가 공개 전 내 결과 읽기', 'POST', '/rest/v1/rpc/qz_my_result', { who: PA, body: { p_contest_id: M } }, 'correct_choice_text가 모두 null');
await probe('3-7', '응A의 응시 행(점수, 시각) 확인', 'GET', `/rest/v1/qz_attempts?id=eq.${s.attemptA}&select=score,is_late,started_at,submitted_at`, { who: PA });
await probe('3-7', '외부인 순위표', 'POST', '/rest/v1/rpc/qz_leaderboard', { body: { p_contest_id: M } }, '응A 1행, 이메일 없음');

saveState(s);
note(`응B 응시 id ${s.attemptB}. 응B의 지각 제출(단계 4)은 응B 시작 시각 + 300초가 지나고 15초쯤 뒤에 실행한다.`);
finish('stage3');
