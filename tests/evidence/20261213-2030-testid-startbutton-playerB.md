<!-- 2026-12-13 20:20:03 KST -->
git log -1 --oneline: 21cdfae test: 작업 13 단계 4 묶음 1 증거(응시자B, K 응시와 지각 제출, L, 끝난 대회)

## 0. 누르기 전 qz_attempts (L, 종료 직전 응시, K)

방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.

출력 원문:

````
실행: node tests/screens/check-attempts.mjs L=b65f46ed-d1fc-4334-a8af-39eaab90e48f 종료직전=078dbc8d-00ef-40d9-8d0b-f131fbb9be6e K=9deface8-427c-4304-af0f-e1c98a27a6ce
조회 시각: 2026-12-13 20:20:14 KST
L (b65f46ed-d1fc-4334-a8af-39eaab90e48f): qz_attempts 0행
종료직전 (078dbc8d-00ef-40d9-8d0b-f131fbb9be6e): qz_attempts 1행
  응시자=playerA 시작=2026-12-13T05:59:03.077147+00:00 제출=2026-12-13T06:00:06.749257+00:00 점수=4 지각=false leave_count=0
K (9deface8-427c-4304-af0f-e1c98a27a6ce): qz_attempts 1행
  응시자=playerB 시작=2026-12-13T11:12:18.457914+00:00 제출=2026-12-13T11:18:13.071451+00:00 점수=0 지각=true leave_count=0
````

## 1. L(시작 전)에서 응시자B가 응시 시작을 한 번 누른 직후 화면. 누른 때 20:20:2x

해시: 브라우저 7f2ea99f110e419fa6b442ab0f6ed4f07a5a5c03db71b25f3bb18e4431f5536f
해시: 파일에 쓴 글 7f2ea99f110e419fa6b442ab0f6ed4f07a5a5c03db71b25f3bb18e4431f5536f
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:20:40 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:20:32 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/b65f46ed-d1fc-4334-a8af-39eaab90e48f
① 이 화면에 있는 공고 표지 5개: logout, start-attempt, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:1 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:0 rank:0 name:0 score:0 elapsed:0 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[]
start-attempt 글=["응시 시작"] disabled=[false]
leave-count 글=[] result 글=["막힘: 아직 시작하지 않은 대회입니다."] my-score 글=[]
build-sha=["21cdfae"] submitter=["1947 송민서"]
SHA256=7f2ea99f110e419fa6b442ab0f6ed4f07a5a5c03db71b25f3bb18e4431f5536f
````

## 2. 종료 직전 응시(끝남)에서 응시자B가 응시 시작을 한 번 누른 직후 화면. 누른 때 20:20:4x

해시: 브라우저 9aa72d3e501431cfd1230364ed558b4b80d664f3c7f0bd898da3e988279b610c
해시: 파일에 쓴 글 9aa72d3e501431cfd1230364ed558b4b80d664f3c7f0bd898da3e988279b610c
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:21:03 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:20:53 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/078dbc8d-00ef-40d9-8d0b-f131fbb9be6e
① 이 화면에 있는 공고 표지 10개: logout, start-attempt, result, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:1 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:0 my-score:0 my-answer-row:0 my-choice:0 correct-choice:0 my-answers-link:0 leaderboard-row:1 rank:1 name:1 score:1 elapsed:1 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[{"rank":"1","name":"시험응시자A","score":"4","elapsed":"63","numericOnly":true,"hasAt":false}]
start-attempt 글=["응시 시작"] disabled=[false]
leave-count 글=[] result 글=["막힘: 이미 끝난 대회입니다."] my-score 글=[]
build-sha=["21cdfae"] submitter=["1947 송민서"]
SHA256=9aa72d3e501431cfd1230364ed558b4b80d664f3c7f0bd898da3e988279b610c
````

## 3. 두 번 누른 뒤 qz_attempts (L, 종료 직전 응시, K)

방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.

출력 원문:

````
실행: node tests/screens/check-attempts.mjs L=b65f46ed-d1fc-4334-a8af-39eaab90e48f 종료직전=078dbc8d-00ef-40d9-8d0b-f131fbb9be6e K=9deface8-427c-4304-af0f-e1c98a27a6ce
조회 시각: 2026-12-13 20:21:03 KST
L (b65f46ed-d1fc-4334-a8af-39eaab90e48f): qz_attempts 0행
종료직전 (078dbc8d-00ef-40d9-8d0b-f131fbb9be6e): qz_attempts 1행
  응시자=playerA 시작=2026-12-13T05:59:03.077147+00:00 제출=2026-12-13T06:00:06.749257+00:00 점수=4 지각=false leave_count=0
K (9deface8-427c-4304-af0f-e1c98a27a6ce): qz_attempts 1행
  응시자=playerB 시작=2026-12-13T11:12:18.457914+00:00 제출=2026-12-13T11:18:13.071451+00:00 점수=0 지각=true leave_count=0
````

