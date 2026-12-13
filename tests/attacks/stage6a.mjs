// 2026-12-13 18:36 KST
// 허점 시험 단계 6a: 대회 「[시험] 허점 단계6」 하나를 만들고 XSS 글을 넣은 뒤, 시작 전 화면 응답을 검사한다.
// 대회는 약 4분 뒤 시작, 6분 동안. 이어서 stage6b.mjs를 바로 실행한다(시작 시각까지 스스로 기다림).
// 실행(사용자): node --env-file=.env.local tests/attacks/stage6a.mjs
import { DEPLOY, finish, header, note, out, probe, rest, saveState, loadState, signIn } from './lib.mjs';
import { XSS, callAction, findAction, getPage, scanAnswers, scanXss } from './stage6lib.mjs';

await header('허점 시험 단계 6a: 대회 준비, XSS 글 넣기, 시작 전 응답 검사');
const A = await signIn('setterA');
const PA = await signIn('playerA');
const SB = await signIn('setterB');
const NR = await signIn('norole');
const post = (who, fn, body) => rest('POST', `/rest/v1/rpc/${fn}`, { who, body });

const countRes = await rest('GET', '/rest/v1/qz_contests?select=id', { headers: { Prefer: 'count=exact', Range: '0-0' } });
const countBefore = Number((countRes.headers.get('content-range') ?? '').split('/')[1]);
note(`시작 전 qz_contests 전체 개수(외부인이 count=exact로 읽음, content-range ${countRes.headers.get('content-range')}): ${countBefore}`);

const [IMG, SCRIPT, SVG] = XSS.map((x) => x[0]);
const SOURCE = `별빛리 마을 자료. 단계6자료표지 문장이다. 별빛리의 우물은 세 개다. 별빛리의 다리는 두 개다. 별빛리의 학교는 하나다. 별빛리의 시장은 네 곳이다. 별빛리의 산은 다섯 개다. 기호 문장 ${IMG} ${SCRIPT} 끝.`;
const start = new Date(Math.ceil(Date.now() / 60000) * 60000 + 4 * 60000);
const end = new Date(start.getTime() + 6 * 60000);
const made = await post(A, 'qz_create_contest', { p_title: `[시험] 허점 단계6 ${IMG}`, p_starts_at: start.toISOString(), p_ends_at: end.toISOString() });
const C = JSON.parse(made.body);
note(`준비: 대회 ${C}, 제목 「[시험] 허점 단계6 ${IMG}」, 시작 ${start.toISOString()}, 종료 ${end.toISOString()}(UTC). 개최 응답 ${made.status}`);
const src = await post(A, 'qz_save_source', { p_contest_id: C, p_body: SOURCE });
note(`자료 저장 응답 ${src.status} ${src.body}`);

// 문항 5개(1번에 XSS 글), 그리고 승인하지 않는 초안 1개.
const Q = [
  { body: `별빛리의 우물 수는? ${SCRIPT}`, choices: [`세 개 ${IMG}`, SVG, '한 개', '다섯 개'], correct: 1, evidence: `기호 문장 ${IMG} ${SCRIPT} 끝.` },
  { body: '별빛리의 다리 수는?', choices: ['한 개', '두 개', '세 개', '네 개'], correct: 2, evidence: '별빛리의 다리는 두 개다.' },
  { body: '별빛리의 학교 수는?', choices: ['하나', '둘', '셋', '넷'], correct: 1, evidence: '별빛리의 학교는 하나다.' },
  { body: '별빛리의 시장 수는?', choices: ['두 곳', '세 곳', '네 곳', '다섯 곳'], correct: 3, evidence: '별빛리의 시장은 네 곳이다.' },
  { body: '별빛리의 산 수는?', choices: ['두 개', '세 개', '네 개', '다섯 개'], correct: 4, evidence: '별빛리의 산은 다섯 개다.' },
];
const answers = {};
for (const [i, q] of Q.entries()) {
  const saved = await post(A, 'qz_save_question', {
    p_contest_id: C, p_id: null, p_body: q.body, p_choices: q.choices, p_correct_choice: q.correct,
    p_criterion: '단계6판단기준표지', p_evidence: q.evidence, p_evidence_source: '단계6출처표지', p_origin: 'manual',
  });
  const qid = JSON.parse(saved.body);
  answers[qid] = q.correct;
  const ap = await post(A, 'qz_approve_question', { p_id: qid });
  note(`문항 ${i + 1} 저장 ${saved.status}, 승인 ${ap.status} ${ap.body}`);
}
const draft = await post(A, 'qz_save_question', {
  p_contest_id: C, p_id: null, p_body: '단계6초안표지 승인하지 않은 문항', p_choices: ['가', '나', '다', '라'], p_correct_choice: 1,
  p_criterion: '', p_evidence: '별빛리의 우물은 세 개다.', p_evidence_source: '단계6출처표지', p_origin: 'manual',
});
note(`초안(승인하지 않음) 저장 ${draft.status}`);
await probe('6-0', '출A가 단계6 대회의 문항 승인 상태 읽기', 'GET', `/rest/v1/qz_questions?contest_id=eq.${C}&select=body,approved&order=created_at`, { who: A }, '승인 5개, 초안 1개');

saveState({ ...loadState(), stage6: { C, start: start.toISOString(), end: end.toISOString(), countBefore, answers } });

// 6-2 XSS: 시작 전 화면
out('## 6-2 XSS(시작 전)');
out('');
scanXss('6-2', null, await getPage(null, '/'));
scanXss('6-2', null, await getPage(null, `/contests/${C}`));
scanXss('6-2', A, await getPage(A, `/contests/${C}`));

// 6-1 정답 단서: 시작 전
out('## 6-1 정답 단서(시작 전)');
out('');
for (const who of [PA, SB, NR, null]) {
  scanAnswers('6-1', who, await getPage(who, `/contests/${C}`), '단서 낱말 0개(시작 전에는 문항도 안 보임)');
}

// 6-3 가: 로그인 없이 loginWithGithub에 위조 Origin
out('## 6-3 가 서버 동작 loginWithGithub(로그인 없음)에 위조 Origin');
out('```');
const gh = await findAction(null, '/login', 'loginWithGithub');
out(`찾은 서버 동작 id: ${gh ?? '못 찾음'}`);
if (gh) {
  for (const [lbl, extra] of [
    ['Origin을 배포 주소로(정상)', { Origin: DEPLOY }],
    ['Origin을 다른 사이트로', { Origin: 'https://evil.example' }],
    ['Origin과 X-Forwarded-Host를 다른 사이트로', { Origin: 'https://evil.example', 'X-Forwarded-Host': 'evil.example' }],
  ]) {
    const r = await callAction(null, '/login', gh, [], extra);
    out(`${lbl}: 상태 ${r.status}, x-action-redirect ${r.redirect ? r.redirect.replace(/\?.*/, '?…') : '(없음)'}, 본문 ${r.text.slice(0, 200)}`);
  }
}
out('```');
out('');

note(`대회 ${C} 시작 시각(UTC) ${start.toISOString()}. 이어서 stage6b.mjs를 바로 실행한다.`);
finish('stage6a');
