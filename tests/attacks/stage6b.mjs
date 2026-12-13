// 2026-12-13 18:36 KST
// 허점 시험 단계 6b: stage6a가 만든 대회에서 응시 화면 응답의 정답 단서, XSS, 서버 동작 위조 Origin을 보고,
// 정답 공개 시각(종료+5분)까지 스스로 기다린 뒤 공개 뒤 응답을 다시 본다. 세 번째 실행은 없다.
// 실행(사용자): stage6a 바로 뒤에 node --env-file=.env.local tests/attacks/stage6b.mjs (약 13분 걸림)
import { DEPLOY, finish, header, loadState, note, out, probe, rest, signIn } from './lib.mjs';
import { callAction, findAction, getPage, scanAnswers, scanXss, sleep } from './stage6lib.mjs';

const st = loadState().stage6;
if (!st) {
  console.log('중단: stage6a를 먼저 실행해야 합니다.');
  process.exit(2);
}
const { C, countBefore, answers } = st;
const start = new Date(st.start);
const end = new Date(st.end);
if (Date.now() > end.getTime() - 90_000) {
  console.log(`중단: 대회 종료(${st.end})가 90초 안으로 남았거나 지났습니다. stage6a부터 다시 실행해야 합니다.`);
  process.exit(2);
}

await header('허점 시험 단계 6b: 응시 화면의 정답 단서, XSS, 서버 동작 위조 Origin, 정답 공개 뒤');
const PA = await signIn('playerA');
const PB = await signIn('playerB');
const SB = await signIn('setterB');
const NR = await signIn('norole');
const post = (who, fn, body) => rest('POST', `/rest/v1/rpc/${fn}`, { who, body });

const waitUntil = async (t, why) => {
  const ms = t.getTime() - Date.now();
  if (ms > 0) {
    console.log(`${why}: ${Math.ceil(ms / 1000)}초 기다림(${t.toISOString()} UTC까지)`);
    await sleep(ms);
  }
};
await waitUntil(new Date(start.getTime() + 15_000), '대회 시작 뒤 15초');

// 응A 응시 시작
const sa = await probe('6-1', '응A가 단계6 대회에 응시 시작', 'POST', '/rest/v1/rpc/qz_start_attempt', { who: PA, body: { p_contest_id: C } }, '응시 id');
const attemptA = JSON.parse(sa.body);

// 6-1 응시 중 정답 단서
out('## 6-1 정답 단서(응시 중, 정답 공개 전)');
out('');
scanAnswers('6-1', PA, await getPage(PA, `/contests/${C}`), '단서 낱말 0개(응시 화면에 정답, 근거, 판단 기준, 출처, 자료, 초안이 없어야 함)');
for (const who of [SB, NR, null]) {
  scanAnswers('6-1', who, await getPage(who, `/contests/${C}`), '단서 낱말 0개');
}

// 6-2 응시 화면 XSS(문항 본문과 선택지)
out('## 6-2 XSS(응시 화면)');
out('');
scanXss('6-2', PA, await getPage(PA, `/contests/${C}`));

// 6-3 나: 응B의 startAttempt 서버 동작에 위조 Origin, 그다음 정상 Origin
out('## 6-3 나 서버 동작 startAttempt(응B 로그인)에 위조 Origin');
out('```');
const sid = await findAction(PB, `/contests/${C}`, 'startAttempt');
out(`찾은 서버 동작 id: ${sid ?? '못 찾음'}`);
const attemptsB = async () => {
  const r = await rest('GET', `/rest/v1/qz_attempts?contest_id=eq.${C}&select=id`, { who: PB });
  return `${r.status} ${r.body}`;
};
out(`요청 전 응B의 이 대회 응시 행: ${await attemptsB()}`);
if (sid) {
  for (const [lbl, extra] of [
    ['Origin을 다른 사이트로', { Origin: 'https://evil.example' }],
    ['Origin과 X-Forwarded-Host를 다른 사이트로', { Origin: 'https://evil.example', 'X-Forwarded-Host': 'evil.example' }],
    ['Origin 머리글 없음', {}],
    ['Origin을 배포 주소로(정상, 마지막)', { Origin: DEPLOY }],
  ]) {
    const r = await callAction(PB, `/contests/${C}`, sid, [C], extra);
    out(`${lbl}: 상태 ${r.status}, 본문 ${r.text.slice(0, 220)}`);
    out(`  그 뒤 응B의 이 대회 응시 행: ${await attemptsB()}`);
  }
}
out('기대: 위조 Origin 두 가지는 거부되고 응시 행이 생기지 않음. 정상 Origin은 응시 행 1개가 생김(요청 형식이 맞다는 대조)');
out('```');
out('');

// 응A 제출(3개 맞힘, 2개 틀림)
const aq = await post(PA, 'qz_attempt_questions', { p_attempt_id: attemptA });
const rows = aq.status === 200 ? JSON.parse(aq.body) : [];
const picks = rows.map((r, i) => ({ question_id: r.question_id, choice: i < 3 ? answers[r.question_id] : (answers[r.question_id] % 4) + 1 }));
await probe('6-1', '응A가 답안 제출(3개 맞힘, 2개 틀림)', 'POST', '/rest/v1/rpc/qz_submit', { who: PA, body: { p_attempt_id: attemptA, p_answers: picks } }, '3점, 지각 아님');
out('## 6-1 정답 단서(제출 뒤, 정답 공개 전)');
out('');
scanAnswers('6-1', PA, await getPage(PA, `/contests/${C}`), '단서 낱말 0개(공개 전에는 내 결과에도 정답이 없어야 함)');

// 정답 공개 뒤
await waitUntil(new Date(end.getTime() + 5 * 60_000 + 15_000), '정답 공개(종료+5분) 뒤 15초');
out('## 6-1 정답 단서(정답 공개 뒤)');
out('');
scanAnswers('6-1', PA, await getPage(PA, `/contests/${C}`), '응A 본인의 결과 화면은 공개 뒤 정답이 보이는 것이 정상. 근거, 판단 기준, 출처, 자료, 초안은 없어야 함');
for (const who of [SB, NR, null]) {
  scanAnswers('6-1', who, await getPage(who, `/contests/${C}`), '단서 낱말 0개');
}
scanXss('6-2', PA, await getPage(PA, `/contests/${C}`));
scanXss('6-2', null, await getPage(null, `/contests/${C}`));

const countRes = await rest('GET', '/rest/v1/qz_contests?select=id', { headers: { Prefer: 'count=exact', Range: '0-0' } });
note(`끝난 뒤 qz_contests 전체 개수: ${(countRes.headers.get('content-range') ?? '').split('/')[1]}(시작 전 ${countBefore}, 단계6 대회 1개를 더함)`);
note(`정리 대상(이 시험이 만든 대회 id): ${C}`);
finish('stage6b');
