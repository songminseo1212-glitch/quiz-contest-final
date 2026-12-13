// 2026-12-13 15:15 KST
// 허점 시험 단계 4: 응B의 지각 제출과 순위표. 응B가 응시를 시작하고 300초가 지난 뒤 실행한다.
// 실행(사용자): node --env-file=.env.local tests/attacks/stage4.mjs
import { finish, header, loadState, note, probe, rest, signIn } from './lib.mjs';

await header('허점 시험 단계 4: 지각 제출과 순위표');
const s = loadState();
if (!s.attemptB) { console.log('중단: 단계 3의 응B 응시 id가 없습니다.'); process.exit(5); }
const PB = await signIn('playerB');
const own = JSON.parse((await rest('GET', `/rest/v1/qz_attempts?id=eq.${s.attemptB}&select=started_at`, { who: PB })).body)[0];
const waited = (Date.now() - new Date(own.started_at).getTime()) / 1000;
note(`응B 시작 시각 ${own.started_at}, 이 PC 시계로 지난 시간 약 ${waited.toFixed(1)}초(판정은 DB 시각으로 함)`);
if (waited < 305) { console.log('중단: 응B가 시작한 지 305초가 지나지 않았습니다.'); process.exit(6); }

const q = JSON.parse((await rest('POST', '/rest/v1/rpc/qz_attempt_questions', { who: PB, body: { p_attempt_id: s.attemptB } })).body);
note(`제한 시간이 지난 뒤 응B가 받은 문항 ${q.length}개`);
await probe('4-1', '응B가 모두 정답으로 지각 제출', 'POST', '/rest/v1/rpc/qz_submit', { who: PB, body: { p_attempt_id: s.attemptB, p_answers: q.map((r) => ({ question_id: r.question_id, choice: s.answers[r.question_id] })) } }, '접수, 0점, is_late true');
await probe('4-1', '응B가 다시 제출해 지각을 제때로 바꾸기', 'POST', '/rest/v1/rpc/qz_submit', { who: PB, body: { p_attempt_id: s.attemptB, p_answers: [] } }, '막힘');
await probe('4-1', '응B가 is_late를 false로 고치기', 'PATCH', `/rest/v1/qz_attempts?id=eq.${s.attemptB}`, { who: PB, body: { is_late: false, score: 5 } }, '거부(42501)');
await probe('4-1', '응B의 응시 행 확인', 'GET', `/rest/v1/qz_attempts?id=eq.${s.attemptB}&select=score,is_late,started_at,submitted_at`, { who: PB });
await probe('4-2', '외부인 순위표(응B 지각, 응C 미제출)', 'POST', '/rest/v1/rpc/qz_leaderboard', { body: { p_contest_id: s.M } }, '응A 1행만');
finish('stage4');
