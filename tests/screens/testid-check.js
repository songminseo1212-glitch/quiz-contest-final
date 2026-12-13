// 2026-12-13 20:12 KST
// 앱 안 브라우저(javascript_tool)에서 화면마다 똑같이 돌리는 점검 코드. 이 파일의 글자를 그대로 붙여 넣어 실행한다.
// 앞쪽은 공고 2.6.11항 코드 원문이고(콘솔 출력을 잡으려고 console.log를 잠시 바꾼다), 뒤쪽은 개수를 세는 줄이다.
// 돌려주는 글은 줄마다 「이름=값」이고, 맨 끝 줄은 그 앞 내용의 SHA-256이다(증거 파일 쓰기 뒤 해시 대조용).
(async () => {
  const logs = []; const origLog = console.log; console.log = (...a) => logs.push(a.join(' '));
  /* 기말 과제 표지 점검(공고 2.6절). 점검할 화면에서 F12 → Console에 붙여 넣고 Enter */
  (() => {

     const ALL = ['login-email', 'login-password', 'login-submit', 'login-github', 'logout', 'contest-title',
         'contest-starts',
         'contest-ends', 'contest-save', 'contest-new', 'question-body', 'question-choice-1',
         'question-choice-2', 'question-choice-3',
         'question-choice-4', 'question-correct', 'question-save', 'source-text', 'source-save', 'ai-draft',
         'question-criterion',
         'question-evidence', 'question-evidence-source', 'question-approve', 'contest-link', 'start-attempt',
         'attempt-question',
         'answer-choice', 'leave-count', 'submit-answers', 'result', 'my-answers', 'my-score', 'my-answer-row',
         'my-choice',
         'correct-choice', 'my-answers-link', 'leaderboard-row', 'rank', 'name', 'score', 'elapsed',
         'leaderboard-link', 'build-sha', 'submitter'];

     const here = [...new Set([...document.querySelectorAll('[data-testid]')]
         .map((e) => e.getAttribute('data-testid')))];

     const ok = ALL.filter((t) => here.includes(t));
     const bad = here.filter((t) => !ALL.includes(t));
     console.log(`① 이 화면에 있는 공고 표지 ${ok.length}개: ${ok.join(', ') || '없음'}\n`

         + `② 공고에 없는 이름(오타 의심) ${bad.length}개: ${bad.join(', ') || '없음'}\n`
         + '이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함');
  })();
  console.log = origLog;
  const T = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)];
  const tx = (e) => e.textContent.trim();
  const ALLN = ['login-email','login-password','login-submit','login-github','logout','contest-title','contest-starts','contest-ends','contest-save','contest-new','question-body','question-choice-1','question-choice-2','question-choice-3','question-choice-4','question-correct','question-save','source-text','source-save','ai-draft','question-criterion','question-evidence','question-evidence-source','question-approve','contest-link','start-attempt','attempt-question','answer-choice','leave-count','submit-answers','result','my-answers','my-score','my-answer-row','my-choice','correct-choice','my-answers-link','leaderboard-row','rank','name','score','elapsed','leaderboard-link','build-sha','submitter'];
  const lines = [];
  lines.push('time=' + new Date().toString().slice(0, 33));
  lines.push('url=' + location.href);
  lines.push(...logs.join('\n').split('\n'));
  lines.push('counts=' + ALLN.map((n) => n + ':' + T(n).length).join(' '));
  const aq = T('attempt-question');
  lines.push('attempt-question 안 answer-choice 개수=' + JSON.stringify(aq.map((q) => q.querySelectorAll('[data-testid="answer-choice"]').length)) + ' 합=' + aq.reduce((s, q) => s + q.querySelectorAll('[data-testid="answer-choice"]').length, 0) + ' 전체 answer-choice=' + T('answer-choice').length);
  lines.push('answer-choice 중 attempt-question 밖=' + T('answer-choice').filter((c) => !c.closest('[data-testid="attempt-question"]')).length);
  lines.push('rows=' + JSON.stringify(T('leaderboard-row').map((r) => { const g = (k) => r.querySelector(`[data-testid="${k}"]`)?.textContent.trim() ?? null; return { rank: g('rank'), name: g('name'), score: g('score'), elapsed: g('elapsed'), numericOnly: ['rank','score','elapsed'].every((k) => /^\d+$/.test(g(k) ?? '')), hasAt: r.textContent.includes('@') }; })));
  lines.push('start-attempt 글=' + JSON.stringify(T('start-attempt').map(tx)) + ' disabled=' + JSON.stringify(T('start-attempt').map((e) => e.disabled)));
  lines.push('leave-count 글=' + JSON.stringify(T('leave-count').map(tx)) + ' result 글=' + JSON.stringify(T('result').map(tx)) + ' my-score 글=' + JSON.stringify(T('my-score').map(tx)));
  lines.push('build-sha=' + JSON.stringify(T('build-sha').map(tx)) + ' submitter=' + JSON.stringify(T('submitter').map(tx)));
  const out = lines.join('\n');
  const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(out)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  return out + '\nSHA256=' + h;
})()
