// 2026-12-13 15:15 KST
// 허점 시험 단계 5: 정답 공개 시각(종료 + 5분) 뒤. 공개 뒤에도 남의 답안과, 응시하지 않은 사람의 문항 읽기가 막히는지 본다.
// 실행(사용자): node --env-file=.env.local tests/attacks/stage5.mjs
import { finish, header, loadState, note, probe, signIn } from './lib.mjs';

await header('허점 시험 단계 5: 정답 공개 뒤');
const s = loadState();
if (!s.M) { console.log('중단: 상태 파일이 없습니다.'); process.exit(5); }
const reveal = new Date(s.endsAt).getTime() + 5 * 60000;
if (Date.now() < reveal + 10000) { console.log(`중단: 정답 공개 시각(${new Date(reveal).toISOString()})이 지나지 않았습니다.`); process.exit(6); }
const B = await signIn('setterB');
const PA = await signIn('playerA');
const PB = await signIn('playerB');
const PC = await signIn('playerC');
const N = await signIn('norole');

await probe('5-1', '응A가 공개 뒤 내 결과 읽기', 'POST', '/rest/v1/rpc/qz_my_result', { who: PA, body: { p_contest_id: s.M } }, 'correct_choice_text가 보임');
await probe('5-2', '응B가 공개 뒤 응A의 답안 읽기', 'GET', `/rest/v1/qz_responses?attempt_id=eq.${s.attemptA}&select=*`, { who: PB }, '빈 결과');
await probe('5-2', '응B가 공개 뒤 응A의 응시 행 읽기', 'GET', `/rest/v1/qz_attempts?id=eq.${s.attemptA}&select=*`, { who: PB }, '빈 결과');
await probe('5-3', '응C(내지 않음)가 공개 뒤 내 결과 읽기', 'POST', '/rest/v1/rpc/qz_my_result', { who: PC, body: { p_contest_id: s.M } }, '빈 결과');
await probe('5-3', '응C가 공개 뒤 제출', 'POST', '/rest/v1/rpc/qz_submit', { who: PC, body: { p_attempt_id: s.attemptC, p_answers: [] } }, '지각(0점)으로 접수되고 순위표에 없음');
for (const [who, label] of [[B, '출B'], [N, '역할 없음']]) {
  await probe('5-4', `${label}가 공개 뒤 M의 문항과 정답 읽기`, 'GET', `/rest/v1/qz_questions?contest_id=eq.${s.M}&select=body,correct_choice`, { who }, '빈 결과');
}
await probe('5-4', '외부인이 공개 뒤 M의 문항 읽기', 'GET', `/rest/v1/qz_questions?contest_id=eq.${s.M}&select=body,correct_choice`, {}, '거부');
await probe('5-5', '외부인 순위표(공개 뒤)', 'POST', '/rest/v1/rpc/qz_leaderboard', { body: { p_contest_id: s.M } }, '응A 1행만');
note(`정리 대상(이 시험이 만든 대회 id): ${s.made.join(', ')}`);
finish('stage5');
