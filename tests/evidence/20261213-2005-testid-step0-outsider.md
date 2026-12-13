<!-- 2026-12-13 20:05 KST -->
방식: 옮겨 씀(해시 확인 안 함. 이 파일은 해시 방식을 정하기 전에 손으로 옮겼고, 아래 「고침:」에 고친 곳을 적었다)
git log -1 --oneline: fd7b252 docs: 허점 시험 단계 6 판정(정답 단서 아님, Origin 대조, 판정 못 함, 브라우저 미확인)

# 단계 4 0번: 시험 대회 K, L 만들기와 로그인 없는 화면 점검

> 비밀 값은 출력하지 않았다(이 파일에는 가릴 값이 없었음). 아래 JSON은 도구가 돌려준 출력 원문이고, `\n`과 `\"`는 도구가 문자열로 감싼 표시이다.
> 대상: 배포 앱 https://quiz-contest-final-eight.vercel.app, 화면 아래 build-sha `fd7b252`. 모두 로그인하지 않은 상태(`logout` 개수 0).
> 브라우저: 앱 안 브라우저(`mcp__Claude_Browser__*`)를 썼다. Playwright MCP는 이 세션에서 열리지 않았다(오류 원문은 맨 아래).
> 시각은 PC 시계(한국 시각). 점검 코드는 공고 2.6.11항 원문을 한 글자도 고치지 않았고, 콘솔 출력을 잡으려고 코드 앞뒤에 `console.log` 바꾸기와 되돌리기, 뒤에 개수를 세는 줄을 붙였다.

고침: 이 파일은 도구 출력을 클로드가 옮겨 적은 것이다. 옮겨 적다 생긴 실수 2곳을 고쳤다. (1) 3-5의 출력에서 빠뜨린 `\"question-body\":0,` 키를 되살렸다. (2) 1번 K 출력의 `"approved":5`를 `"approve":5`로 잘못 적은 것을 바로잡았다. 값 하나하나가 원본과 같은지는 대조하지 못했고, 5개 JSON의 `counts` 키 구성만 코드의 목록과 맞는지 확인했다.

## 1. 시험 대회 K, L 만들기 (시험출제자A, `tests/screens/make-contests.mjs`)

```
$ node tests/screens/make-contests.mjs K
{"contest":"K","id":"9deface8-427c-4304-af0f-e1c98a27a6ce","title":"[시험] 표지 점검 K 진행 중","starts_at":"2026-12-13T11:00:17.966+00:00","ends_at":"2026-12-13T12:40:17.966+00:00","questions":5,"approved":5,"drafts":0,"now":"2026-12-13T11:01:19.623Z"}
$ node tests/screens/make-contests.mjs L
{"contest":"L","id":"b65f46ed-d1fc-4334-a8af-39eaab90e48f","title":"[시험] 표지 점검 L 시작 전","starts_at":"2026-12-15T11:01:20.116+00:00","ends_at":"2026-12-15T11:31:20.116+00:00","questions":4,"approved":1,"drafts":3,"now":"2026-12-13T11:01:20.621Z"}
```


## 2. 실행한 코드(1번부터 5번까지 모두 같음)

```js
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
const names = ['logout','login-email','login-password','login-submit','login-github','contest-title','contest-save','contest-link','start-attempt','attempt-question','answer-choice','submit-answers','source-text','source-save','ai-draft','question-body','question-approve','question-save','my-answers','leave-count','correct-choice','leaderboard-row'];
const counts = Object.fromEntries(names.map((n) => [n, T(n).length]));
const rows = T('leaderboard-row').map((r) => { const g = (k) => r.querySelector(`[data-testid="${k}"]`)?.textContent.trim() ?? null; return { rank: g('rank'), name: g('name'), score: g('score'), elapsed: g('elapsed'), numericOnly: ['rank','score','elapsed'].every((k) => /^\d+$/.test(g(k) ?? '')), hasAt: r.textContent.includes('@') }; });
JSON.stringify({ time: new Date().toString().slice(0, 33), url: location.href, console: logs, counts, rows, build: T('build-sha').map((e) => e.textContent.trim()), submitter: T('submitter').map((e) => e.textContent.trim()), result: T('result').map((e) => e.textContent.trim()), loginPasswordType: T('login-password').map((e) => e.type) });
```

## 3. 출력 원문

### 3-1. `/` 로그인하지 않은 첫 화면 (5-S1)

```
"{\"time\":\"Sun Dec 13 2026 20:02:34 GMT+0900\",\"url\":\"https://quiz-contest-final-eight.vercel.app/\",\"console\":[\"① 이 화면에 있는 공고 표지 8개: login-email, login-password, login-submit, login-github, contest-link, result, build-sha, submitter\\n② 공고에 없는 이름(오타 의심) 0개: 없음\\n이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함\"],\"counts\":{\"logout\":0,\"login-email\":1,\"login-password\":1,\"login-submit\":1,\"login-github\":1,\"contest-title\":0,\"contest-save\":0,\"contest-link\":5,\"start-attempt\":0,\"attempt-question\":0,\"answer-choice\":0,\"submit-answers\":0,\"source-text\":0,\"source-save\":0,\"ai-draft\":0,\"question-body\":0,\"question-approve\":0,\"question-save\":0,\"my-answers\":0,\"leave-count\":0,\"correct-choice\":0,\"leaderboard-row\":0},\"rows\":[],\"build\":[\"fd7b252\"],\"submitter\":[\"1947 송민서\"],\"result\":[\"\"],\"loginPasswordType\":[\"password\"]}"
```

### 3-2. `[시험] 종료 직전 응시` 끝난 대회, 로그인 없음 (5-S6, 항목 3)

```
"{\"time\":\"Sun Dec 13 2026 20:02:47 GMT+0900\",\"url\":\"https://quiz-contest-final-eight.vercel.app/contests/078dbc8d-00ef-40d9-8d0b-f131fbb9be6e\",\"console\":[\"① 이 화면에 있는 공고 표지 8개: result, leaderboard-row, rank, name, score, elapsed, build-sha, submitter\\n② 공고에 없는 이름(오타 의심) 0개: 없음\\n이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함\"],\"counts\":{\"logout\":0,\"login-email\":0,\"login-password\":0,\"login-submit\":0,\"login-github\":0,\"contest-title\":0,\"contest-save\":0,\"contest-link\":0,\"start-attempt\":0,\"attempt-question\":0,\"answer-choice\":0,\"submit-answers\":0,\"source-text\":0,\"source-save\":0,\"ai-draft\":0,\"question-body\":0,\"question-approve\":0,\"question-save\":0,\"my-answers\":0,\"leave-count\":0,\"correct-choice\":0,\"leaderboard-row\":1},\"rows\":[{\"rank\":\"1\",\"name\":\"시험응시자A\",\"score\":\"4\",\"elapsed\":\"63\",\"numericOnly\":true,\"hasAt\":false}],\"build\":[\"fd7b252\"],\"submitter\":[\"1947 송민서\"],\"result\":[\"\"],\"loginPasswordType\":[]}"
```

### 3-3. `[시험] 지각 제출 확인` 끝난 대회, 로그인 없음, 순위표가 빔 (5-S6, 항목 3)

```
"{\"time\":\"Sun Dec 13 2026 20:02:56 GMT+0900\",\"url\":\"https://quiz-contest-final-eight.vercel.app/contests/da8694fb-82e7-472d-9d24-b045a268d49d\",\"console\":[\"① 이 화면에 있는 공고 표지 3개: result, build-sha, submitter\\n② 공고에 없는 이름(오타 의심) 0개: 없음\\n이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함\"],\"counts\":{\"logout\":0,\"login-email\":0,\"login-password\":0,\"login-submit\":0,\"login-github\":0,\"contest-title\":0,\"contest-save\":0,\"contest-link\":0,\"start-attempt\":0,\"attempt-question\":0,\"answer-choice\":0,\"submit-answers\":0,\"source-text\":0,\"source-save\":0,\"ai-draft\":0,\"question-body\":0,\"question-approve\":0,\"question-save\":0,\"my-answers\":0,\"leave-count\":0,\"correct-choice\":0,\"leaderboard-row\":0},\"rows\":[],\"build\":[\"fd7b252\"],\"submitter\":[\"1947 송민서\"],\"result\":[\"\"],\"loginPasswordType\":[]}"
```

### 3-4. `[시험] 배포 기본 기능 확인` 끝난 대회, 로그인 없음 (5-S6, 항목 3)

```
"{\"time\":\"Sun Dec 13 2026 20:03:05 GMT+0900\",\"url\":\"https://quiz-contest-final-eight.vercel.app/contests/83ada80f-2e75-418e-abee-943981ce7d1a\",\"console\":[\"① 이 화면에 있는 공고 표지 8개: result, leaderboard-row, rank, name, score, elapsed, build-sha, submitter\\n② 공고에 없는 이름(오타 의심) 0개: 없음\\n이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함\"],\"counts\":{\"logout\":0,\"login-email\":0,\"login-password\":0,\"login-submit\":0,\"login-github\":0,\"contest-title\":0,\"contest-save\":0,\"contest-link\":0,\"start-attempt\":0,\"attempt-question\":0,\"answer-choice\":0,\"submit-answers\":0,\"source-text\":0,\"source-save\":0,\"ai-draft\":0,\"question-body\":0,\"question-approve\":0,\"question-save\":0,\"my-answers\":0,\"leave-count\":0,\"correct-choice\":0,\"leaderboard-row\":1},\"rows\":[{\"rank\":\"1\",\"name\":\"시험응시자A\",\"score\":\"3\",\"elapsed\":\"15\",\"numericOnly\":true,\"hasAt\":false}],\"build\":[\"fd7b252\"],\"submitter\":[\"1947 송민서\"],\"result\":[\"\"],\"loginPasswordType\":[]}"
```

### 3-5. `[시험] 표지 점검 K 진행 중` 진행 중 대회, 로그인 없음, 응시 전이라 순위표가 빔 (5-S6, 항목 4)

```
"{\"time\":\"Sun Dec 13 2026 20:03:15 GMT+0900\",\"url\":\"https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce\",\"console\":[\"① 이 화면에 있는 공고 표지 3개: result, build-sha, submitter\\n② 공고에 없는 이름(오타 의심) 0개: 없음\\n이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함\"],\"counts\":{\"logout\":0,\"login-email\":0,\"login-password\":0,\"login-submit\":0,\"login-github\":0,\"contest-title\":0,\"contest-save\":0,\"contest-link\":0,\"start-attempt\":0,\"attempt-question\":0,\"answer-choice\":0,\"submit-answers\":0,\"source-text\":0,\"source-save\":0,\"ai-draft\":0,\"question-body\":0,\"question-approve\":0,\"question-save\":0,\"my-answers\":0,\"leave-count\":0,\"correct-choice\":0,\"leaderboard-row\":0},\"rows\":[],\"build\":[\"fd7b252\"],\"submitter\":[\"1947 송민서\"],\"result\":[\"\"],\"loginPasswordType\":[]}"
```

## 4. Playwright MCP 오류 원문

```
Error: Browser is already in use for C:\Users\sjsor\AppData\Local\ms-playwright-mcp\mcp-chrome-b5488dc, use --isolated to run multiple instances of the same browser
```

`Get-CimInstance Win32_Process`로 그 프로필을 쓰는 프로세스를 보았다: chrome.exe PID 13396(부모 6908, 시작 13:27:14)와 그 자식 7개. 이 세션이 연 것이 아니라서 닫지 않았다.
