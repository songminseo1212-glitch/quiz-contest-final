<!-- 2026-12-13 20:28:26 KST -->
git log -1 --oneline: d60d365 test: 작업 13 단계 4 묶음 2 증거에 blur 확인 못 함 한계 추가

## 1. K 진행 중, 시험출제자A 화면. 응시 목록의 leave-count와 순위표

해시: 브라우저 32fee39826a36ecb95027532f4021f4fc16515385aeb250e5e24d7f3f642fdc5
해시: 파일에 쓴 글 32fee39826a36ecb95027532f4021f4fc16515385aeb250e5e24d7f3f642fdc5
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:28:26 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:28:16 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
① 이 화면에 있는 공고 표지 10개: logout, leave-count, result, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:0 attempt-question:0 answer-choice:0 leave-count:2 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:1 rank:1 name:1 score:1 elapsed:1 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[{"rank":"1","name":"시험응시자A","score":"2","elapsed":"74","numericOnly":true,"hasAt":false}]
start-attempt 글=[] disabled=[]
leave-count 글=["0","3"] result 글=[""] my-score 글=[]
build-sha=["21cdfae"] submitter=["1947 송민서"]
leave-count별 숫자만=[true,true] 소속 행 글=["시험응시자B2026-12-13 20:122026-12-13 20:180지각0","시험응시자A2026-12-13 20:232026-12-13 20:242제때3"] 응시 목록 링크=[]
SHA256=32fee39826a36ecb95027532f4021f4fc16515385aeb250e5e24d7f3f642fdc5
````

## 2. 같은 때 DB 값(qz_attempts, K). 화면 leave-count와 대조

방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.

출력 원문:

````
실행: node tests/screens/check-attempts.mjs K=9deface8-427c-4304-af0f-e1c98a27a6ce
조회 시각: 2026-12-13 20:28:26 KST
K (9deface8-427c-4304-af0f-e1c98a27a6ce): qz_attempts 2행
  응시자=playerB 시작=2026-12-13T11:12:18.457914+00:00 제출=2026-12-13T11:18:13.071451+00:00 점수=0 지각=true leave_count=0
  응시자=playerA 시작=2026-12-13T11:23:21.491705+00:00 제출=2026-12-13T11:24:35.648586+00:00 점수=2 지각=false leave_count=3
````

## 3. L(시작 전, 초안 3개와 승인 1개) 출제자 화면. 표준 점검과 초안 카드 점검

해시: 브라우저 48bfec0d574072eca7fa18d22f4ea611591f4a2fe07efa4c9897113fae98aeb7
해시: 파일에 쓴 글 48bfec0d574072eca7fa18d22f4ea611591f4a2fe07efa4c9897113fae98aeb7
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:29:09 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:28:43 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/b65f46ed-d1fc-4334-a8af-39eaab90e48f
① 이 화면에 있는 공고 표지 18개: logout, question-body, question-choice-1, question-choice-2, question-choice-3, question-choice-4, question-correct, question-save, source-text, source-save, ai-draft, question-criterion, question-evidence, question-evidence-source, question-approve, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:1 question-choice-1:1 question-choice-2:1 question-choice-3:1 question-choice-4:1 question-correct:1 question-save:1 source-text:1 source-save:1 ai-draft:1 question-criterion:1 question-evidence:1 question-evidence-source:1 question-approve:3 contest-link:0 start-attempt:0 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=[] disabled=[]
leave-count 글=[] result 글=[""] my-score 글=[]
build-sha=["21cdfae"] submitter=["1947 송민서"]
초안 카드 점검(TEST-PLAN 5.1 코드와 같은 방식, 카드 앞 120자)=["시험 문항 2\n\n가1\n나1\n다1\n라1\n\n정답: 1번\n\n근거 문장: 시험 근거 문장 2번입니다.\n\n근거의 출처: 시험 자료\n\n만든 방식: 직접 입력\n\n승인\n고치기\n지우기","시험 문항 3\n\n가2\n나2\n다2\n라2\n\n정답: 1번\n\n근거 문장: 시험 근거 문장 3번입니다.\n\n근거의 출처: 시험 자료\n\n만든 방식: 직접 입력\n\n승인\n고치기\n지우기","시험 문항 4\n\n가3\n나3\n다3\n라3\n\n정답: 1번\n\n근거 문장: 시험 근거 문장 4번입니다.\n\n근거의 출처: 시험 자료\n\n만든 방식: 직접 입력\n\n승인\n고치기\n지우기"]
question-body 글=[""]
카드별 서로 다른 question-approve 수=[1,1,1] 카드 수=3 서로 다른 카드 수=3
카드별 안에 든 글 1=[[],[],[]]
SHA256=48bfec0d574072eca7fa18d22f4ea611591f4a2fe07efa4c9897113fae98aeb7
````

## 4. L 문항 번호별 카드(문항 1은 승인한 문항). 카드 안 question-approve 수와 다른 문항 글

해시: 브라우저 e91eb7748099a1b919f0228fe2dc1ee60039581a52b1735697317e10aa2a6283
해시: 파일에 쓴 글 e91eb7748099a1b919f0228fe2dc1ee60039581a52b1735697317e10aa2a6283
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:29:09 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:28:51 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/b65f46ed-d1fc-4334-a8af-39eaab90e48f
문항을 담은 li 수=0
문항 번호별 카드=[{"no":"1","approve버튼수":0,"승인글":"","다른문항글":[]},{"no":"2","approve버튼수":1,"승인글":"","다른문항글":[]},{"no":"3","approve버튼수":1,"승인글":"","다른문항글":[]},{"no":"4","approve버튼수":1,"승인글":"","다른문항글":[]}]
전체 question-approve=3 단추 글=["승인","승인","승인"]
SHA256=e91eb7748099a1b919f0228fe2dc1ee60039581a52b1735697317e10aa2a6283
````

고침: 위 3번과 4번의 「점검 코드는 tests/screens/testid-check.js 전문」 문장은 틀리다. 3번은 testid-check.js 끝에 초안 카드 점검 줄 4개를 더 붙인 코드이고, 1번은 testid-check.js 끝에 leave-count 줄 1개를 더 붙인 코드이다. 4번은 문항 번호별 카드를 보는 별도의 짧은 코드이다. 더한 줄과 4번 코드는 파일로 저장하지 않았고 이 대화의 도구 호출에만 남아 있다.

해설(클로드가 단 글, 출력 아님): 3번 출력의 `question-body 글=[""]`과 4번 첫 줄 `문항을 담은 li 수=0`, 「승인글」 빈칸은 내가 쓴 코드가 값을 못 읽은 부분이다(`question-body`는 입력칸 1개라 값이 빈 문자열이고, 승인한 문항 1의 「승인: 승인함」 글은 이 코드로는 못 찾았다). 판단 근거로 쓰지 않았다. 판단은 3번의 「초안 카드 점검」 출력과 4번의 번호별 `approve버튼수`로 했다.

한계: 앞 묶음 2에서 blur(포커스 잃음) 이벤트는 실제로 일으키지 못했다(묶음 2 증거 파일 맨 끝 「한계:」). 이 묶음의 출제자 화면 `leave-count`(A 3, B 0)는 숨김(visibilitychange hidden) 3번으로 센 값이다.
## 5. 정리 전 모든 대회와 딸린 행 수(읽기만, 지우기 전 목록)

방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.

출력 원문:

````
조회 시각: 2026-12-13 20:29:27 KST
qz_contests 5행
83ada80f-2e75-418e-abee-943981ce7d1a | [시험] 배포 기본 기능 확인 | 2026-12-13T05:00:00+00:00 ~ 2026-12-13T05:30:00+00:00 | qz_sources=1 qz_questions=5 qz_attempts=1 qz_attempt_items=5 qz_responses=5
da8694fb-82e7-472d-9d24-b045a268d49d | [시험] 지각 제출 확인 | 2026-12-13T05:17:00+00:00 ~ 2026-12-13T05:23:00+00:00 | qz_sources=1 qz_questions=5 qz_attempts=1 qz_attempt_items=5 qz_responses=5
078dbc8d-00ef-40d9-8d0b-f131fbb9be6e | [시험] 종료 직전 응시 | 2026-12-13T05:54:00+00:00 ~ 2026-12-13T06:00:00+00:00 | qz_sources=1 qz_questions=5 qz_attempts=1 qz_attempt_items=5 qz_responses=5
9deface8-427c-4304-af0f-e1c98a27a6ce | [시험] 표지 점검 K 진행 중 | 2026-12-13T11:00:17.966+00:00 ~ 2026-12-13T12:40:17.966+00:00 | qz_sources=1 qz_questions=5 qz_attempts=2 qz_attempt_items=10 qz_responses=6
b65f46ed-d1fc-4334-a8af-39eaab90e48f | [시험] 표지 점검 L 시작 전 | 2026-12-15T11:01:20.116+00:00 ~ 2026-12-15T11:31:20.116+00:00 | qz_sources=1 qz_questions=4 qz_attempts=0 qz_attempt_items=0 qz_responses=0
````

