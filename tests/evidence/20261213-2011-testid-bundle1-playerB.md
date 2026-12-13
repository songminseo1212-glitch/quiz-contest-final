<!-- 2026-12-13 20:12:14 KST -->
git log -1 --oneline: 8dd8c26 test: 작업 13 단계 4 0번 증거(로그인 없는 화면 5곳 표지 점검, 손으로 옮김)

## 1. K 진행 중, 응시자B 로그인, 응시 시작 전 (5-S9)

해시: 브라우저 c5b87531a436f47626165c9f9a71863f299d0683423304ac038f471b11bb514a
해시: 파일에 쓴 글 c5b87531a436f47626165c9f9a71863f299d0683423304ac038f471b11bb514a
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:12:14 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:12:07 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
① 이 화면에 있는 공고 표지 5개: logout, start-attempt, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:1 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=["응시 시작"] disabled=[false]
leave-count 글=[] result 글=[""] my-score 글=[]
build-sha=["fd7b252"] submitter=["1947 송민서"]
SHA256=c5b87531a436f47626165c9f9a71863f299d0683423304ac038f471b11bb514a
````

## 2. K 응시 시작 직후 문항 화면 (5-S11, 항목 9). 응시 시작 버튼을 20:12:19쯤 누름

해시: 브라우저 bb7635caa63470917b9d2c81f7ebf3306057645a6d8281e4c3d69aab091cd39b
해시: 파일에 쓴 글 bb7635caa63470917b9d2c81f7ebf3306057645a6d8281e4c3d69aab091cd39b
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:12:38 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:12:29 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
① 이 화면에 있는 공고 표지 7개: logout, attempt-question, answer-choice, submit-answers, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:0 attempt-question:5 answer-choice:20 leave-count:0 submit-answers:1 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[4,4,4,4,4] 합=20 전체 answer-choice=20
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=[] disabled=[]
leave-count 글=[] result 글=["응시를 시작했습니다."] my-score 글=[]
build-sha=["fd7b252"] submitter=["1947 송민서"]
SHA256=bb7635caa63470917b9d2c81f7ebf3306057645a6d8281e4c3d69aab091cd39b
````

## 3. L 시작 전 대회, 응시자B 로그인 (항목 1 시작 전 응시자 화면)

해시: 브라우저 e0cc8f59f0c68ed5ae7b171d253528148f77fa85208aaa789e18492b87f2a396
해시: 파일에 쓴 글 e0cc8f59f0c68ed5ae7b171d253528148f77fa85208aaa789e18492b87f2a396
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:13:03 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:12:57 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/b65f46ed-d1fc-4334-a8af-39eaab90e48f
① 이 화면에 있는 공고 표지 5개: logout, start-attempt, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:1 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=["응시 시작"] disabled=[false]
leave-count 글=[] result 글=[""] my-score 글=[]
build-sha=["fd7b252"] submitter=["1947 송민서"]
SHA256=e0cc8f59f0c68ed5ae7b171d253528148f77fa85208aaa789e18492b87f2a396
````

## 4. 종료 직전 응시(끝남, 정답 공개 시각 지남), 응시자B는 참가하지 않음 (항목 5)

해시: 브라우저 0974d34ea3578e8b0ea427c5e95b934d75cd21be0c11506b354341c2f1e093bd
해시: 파일에 쓴 글 0974d34ea3578e8b0ea427c5e95b934d75cd21be0c11506b354341c2f1e093bd
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:13:21 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:13:15 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/078dbc8d-00ef-40d9-8d0b-f131fbb9be6e
① 이 화면에 있는 공고 표지 10개: logout, start-attempt, result, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:1 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:1 rank:1 name:1 score:1 elapsed:1 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[{"rank":"1","name":"시험응시자A","score":"4","elapsed":"63","numericOnly":true,"hasAt":false}]
start-attempt 글=["응시 시작"] disabled=[false]
leave-count 글=[] result 글=[""] my-score 글=[]
build-sha=["fd7b252"] submitter=["1947 송민서"]
SHA256=0974d34ea3578e8b0ea427c5e95b934d75cd21be0c11506b354341c2f1e093bd
````

## 5. 316초 뒤 첫 화면의 contest-link를 눌러 K에 다시 들어온 화면 (항목 10). 응시 시작 20:12:19쯤, 이 화면 20:17:59

해시: 브라우저 53d1469790847d144384931139817113c0b3cd8de801100c09094029c643a1a9
해시: 파일에 쓴 글 53d1469790847d144384931139817113c0b3cd8de801100c09094029c643a1a9
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:18:08 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:17:59 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
① 이 화면에 있는 공고 표지 7개: logout, attempt-question, answer-choice, submit-answers, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:0 attempt-question:5 answer-choice:20 leave-count:0 submit-answers:1 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[4,4,4,4,4] 합=20 전체 answer-choice=20
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=[] disabled=[]
leave-count 글=[] result 글=[""] my-score 글=[]
build-sha=["fd7b252"] submitter=["1947 송민서"]
SHA256=53d1469790847d144384931139817113c0b3cd8de801100c09094029c643a1a9
````

## 6. 문항 1에서 답 하나만 고르고 지각 제출한 뒤 화면 (항목 10, 지각 제출). 순위표 행 0개

해시: 브라우저 286c54ebc8fee36ce212c2215cbe79a55a8f059b31a80c440324b93fb856ff52
해시: 파일에 쓴 글 286c54ebc8fee36ce212c2215cbe79a55a8f059b31a80c440324b93fb856ff52
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:18:34 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:18:24 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
① 이 화면에 있는 공고 표지 8개: logout, result, my-answers, my-score, my-answer-row, my-choice, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:0 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:1 my-score:1 my-answer-row:5 my-choice:5 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=[] disabled=[]
leave-count 글=[] result 글=["지각: 0점으로 기록되었습니다."] my-score 글=["0"]
build-sha=["fd7b252"] submitter=["1947 송민서"]
SHA256=286c54ebc8fee36ce212c2215cbe79a55a8f059b31a80c440324b93fb856ff52
````

> 해설(클로드가 단 글, 출력 아님): 5번 화면의 접근성 목록(`read_page`)에는 「남은 시간: 0분 00초」, 「제한 시간이 지났습니다. 지금 내면 지각으로 0점 처리됩니다.」, 「응시 화면을 0번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」가 있었고, 6번 직후에는 「지각: 0점으로 기록되었습니다.」, 「제한 시간이 지난 뒤에 내서 지각으로 기록되었습니다. 순위표에는 들어가지 않습니다.」, 「문항별 결과와 정답은 정답 공개 시각 뒤에 볼 수 있습니다.」가 있었다. 이 글들은 해시로 확인한 출력이 아니다.

