<!-- 2026-12-13 20:25:06 KST -->
git log -1 --oneline: ca85a3a test: 작업 13 단계 4 응시 시작 단추 확인 증거(시작 전, 끝난 대회에서 막힘, 응시 기록 안 생김)

## 1. K 진행 중, 응시자A 로그인, 응시 시작 전 (5-S9). build-sha 21cdfae로 바뀐 것도 여기서 확인

해시: 브라우저 cf2eb93a95700c2095af1cbde44e9dbbddcbc24bd01cbd5f8d896ad74ce9d8c6
해시: 파일에 쓴 글 cf2eb93a95700c2095af1cbde44e9dbbddcbc24bd01cbd5f8d896ad74ce9d8c6
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:25:06 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:23:16 GMT+0900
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
build-sha=["21cdfae"] submitter=["1947 송민서"]
SHA256=cf2eb93a95700c2095af1cbde44e9dbbddcbc24bd01cbd5f8d896ad74ce9d8c6
````

## 2. 이탈 3번(탭 숨김) 뒤, 답을 고르고 제출하기 직전의 응시 화면 (5-S11)

해시: 브라우저 b934d44772401fb9b927ad51ec04d00efd5366d699c812e76fcda7354f54a3d2
해시: 파일에 쓴 글 b934d44772401fb9b927ad51ec04d00efd5366d699c812e76fcda7354f54a3d2
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:25:06 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:24:27 GMT+0900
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
build-sha=["21cdfae"] submitter=["1947 송민서"]
SHA256=b934d44772401fb9b927ad51ec04d00efd5366d699c812e76fcda7354f54a3d2
````

## 3. 이탈 기록과 안내 문구 숫자(제출 직전, 위 2번과 같은 응시 화면)

해시: 브라우저 a82253e2eaeecf59d27e8109e7ed3902038fd52b77a01dcb45dae8673f9f89b9
해시: 파일에 쓴 글 a82253e2eaeecf59d27e8109e7ed3902038fd52b77a01dcb45dae8673f9f89b9
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:25:06 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:24:32 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
vis=visible hasFocus=true
이벤트 기록(응시 시작 뒤 붙인 리스너, visibilitychange/blur/focus)=["visibilitychange@16254ms vis=hidden hasFocus=true","visibilitychange@16254ms vis=visible hasFocus=true","visibilitychange@27006ms vis=hidden hasFocus=true","visibilitychange@27007ms vis=visible hasFocus=true","visibilitychange@35147ms vis=hidden hasFocus=true","visibilitychange@35148ms vis=visible hasFocus=true"]
안내 문구=["응시 화면을 3번 벗어났습니다. 이 횟수는 출제자에게 보입니다."]
남은 시간 글=["남은 시간: 3분 50초"]
SHA256=a82253e2eaeecf59d27e8109e7ed3902038fd52b77a01dcb45dae8673f9f89b9
````

## 4. 제한 시간 안에 제출한 직후 화면. 순위표에 A만 있음

해시: 브라우저 094e106b893c70de791d3b4c829396af53dc9da4ed4ff47f9739a6909cf889bd
해시: 파일에 쓴 글 094e106b893c70de791d3b4c829396af53dc9da4ed4ff47f9739a6909cf889bd
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:25:06 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:24:46 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
① 이 화면에 있는 공고 표지 13개: logout, result, my-answers, my-score, my-answer-row, my-choice, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:0 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:1 my-score:1 my-answer-row:5 my-choice:5 correct-choice:0 my-answers-link:0 leaderboard-row:1 rank:1 name:1 score:1 elapsed:1 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[{"rank":"1","name":"시험응시자A","score":"2","elapsed":"74","numericOnly":true,"hasAt":false}]
start-attempt 글=[] disabled=[]
leave-count 글=[] result 글=["제출: 2점"] my-score 글=["2"]
build-sha=["21cdfae"] submitter=["1947 송민서"]
SHA256=094e106b893c70de791d3b4c829396af53dc9da4ed4ff47f9739a6909cf889bd
````

## 5. K 제출 뒤, 정답 공개 전 정답 관련 글 점검(5-S13, TEST-PLAN 5.1 코드). 위 3번과 같은 별도 코드

해시: 브라우저 2c460dae75de326ac90874b7cedc5d2680cb797eb68fe6218cb550c8676cb591
해시: 파일에 쓴 글 2c460dae75de326ac90874b7cedc5d2680cb797eb68fe6218cb550c8676cb591
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:25:50 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:25:19 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/9deface8-427c-4304-af0f-e1c98a27a6ce
정답 관련 글 점검(TEST-PLAN 5.1, 기대 0)=0
my-answer-row 수=5
my-answer-row 글=["시험 문항 5내가 고른 답: 다4","시험 문항 1내가 고른 답: 가0","시험 문항 4내가 고른 답: 가3","시험 문항 2내가 고른 답: 다1","시험 문항 3내가 고른 답: 나2"]
SHA256=2c460dae75de326ac90874b7cedc5d2680cb797eb68fe6218cb550c8676cb591
````

## 6. 종료 직전 응시(정답 공개 뒤), 응시자A 본인 화면 (5-S14). 위 2번 코드 뒤에 줄 2개를 더 붙인 코드

해시: 브라우저 fdbae53b73a07f5af711f781e4ab4930cda92cabb2f2c8fd223a32c9de93d1a9
해시: 파일에 쓴 글 fdbae53b73a07f5af711f781e4ab4930cda92cabb2f2c8fd223a32c9de93d1a9
판정: 옮겨 씀(해시 일치)
쓴 시각: 2026-12-13 20:25:51 KST

점검 코드는 `tests/screens/testid-check.js` 전문이고 아래에 다시 적지 않는다(같은 글자를 붙여 넣어 실행).

출력 원문(맨 끝 SHA256 줄은 해시 대상이 아님):

````
time=Sun Dec 13 2026 20:25:33 GMT+0900
url=https://quiz-contest-final-eight.vercel.app/contests/078dbc8d-00ef-40d9-8d0b-f131fbb9be6e
① 이 화면에 있는 공고 표지 14개: logout, result, my-answers, my-score, my-answer-row, my-choice, correct-choice, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
counts=login-email:0 login-password:0 login-submit:0 login-github:0 logout:1 contest-title:0 contest-starts:0 contest-ends:0 contest-save:0 contest-new:0 question-body:0 question-choice-1:0 question-choice-2:0 question-choice-3:0 question-choice-4:0 question-correct:0 question-save:0 source-text:0 source-save:0 ai-draft:0 question-criterion:0 question-evidence:0 question-evidence-source:0 question-approve:0 contest-link:0 start-attempt:0 attempt-question:0 answer-choice:0 leave-count:0 submit-answers:0 result:1 my-answers:1 my-score:1 my-answer-row:5 my-choice:5 correct-choice:5 my-answers-link:0 leaderboard-row:1 rank:1 name:1 score:1 elapsed:1 leaderboard-link:0 build-sha:1 submitter:1
attempt-question 안 answer-choice 개수=[] 합=0 전체 answer-choice=0
answer-choice 중 attempt-question 밖=0
rows=[{"rank":"1","name":"시험응시자A","score":"4","elapsed":"63","numericOnly":true,"hasAt":false}]
start-attempt 글=[] disabled=[]
leave-count 글=[] result 글=[""] my-score 글=["4"]
build-sha=["21cdfae"] submitter=["1947 송민서"]
my-answer-row별 correct-choice 개수=[1,1,1,1,1] 행별 my-choice 개수=[1,1,1,1,1]
correct-choice 글=["태양","100도","서울","세종대왕","혈액을 온몸으로 보낸다"] my-choice 글=["태양","100도","서울","이순신","혈액을 온몸으로 보낸다"] my-score 글=["4"]
SHA256=fdbae53b73a07f5af711f781e4ab4930cda92cabb2f2c8fd223a32c9de93d1a9
````

## 7. K, 종료 직전 응시의 qz_attempts (응시자A의 leave_count 기록)

방식: 스크립트 출력을 파일에 바로 씀(옮겨 적지 않음). 읽기만 하는 조회이다.

출력 원문:

````
실행: node tests/screens/check-attempts.mjs K=9deface8-427c-4304-af0f-e1c98a27a6ce 종료직전=078dbc8d-00ef-40d9-8d0b-f131fbb9be6e
조회 시각: 2026-12-13 20:25:51 KST
K (9deface8-427c-4304-af0f-e1c98a27a6ce): qz_attempts 2행
  응시자=playerB 시작=2026-12-13T11:12:18.457914+00:00 제출=2026-12-13T11:18:13.071451+00:00 점수=0 지각=true leave_count=0
  응시자=playerA 시작=2026-12-13T11:23:21.491705+00:00 제출=2026-12-13T11:24:35.648586+00:00 점수=2 지각=false leave_count=3
종료직전 (078dbc8d-00ef-40d9-8d0b-f131fbb9be6e): qz_attempts 1행
  응시자=playerA 시작=2026-12-13T05:59:03.077147+00:00 제출=2026-12-13T06:00:06.749257+00:00 점수=4 지각=false leave_count=0
````

고침: 위 3번과 5번의 「점검 코드는 tests/screens/testid-check.js 전문」 문장은 잘못이다. 3번은 이벤트 기록과 안내 문구를 읽는 별도의 짧은 코드이고, 5번은 TEST-PLAN 5.1의 정답 관련 글 점검 코드를 감싼 것이며, 6번은 testid-check.js 끝에 correct-choice 줄 2개를 더 붙인 코드이다. 3번, 5번 코드는 별도 파일로 저장하지 않았고 이 대화의 도구 호출에만 남아 있다. 6번에서 더한 줄도 testid-check.js에는 없다.

해설(클로드가 단 글, 출력 아님): 응시 시작 직후 점검(20:24:15)의 출력은 도구가 마지막 해시 줄 앞부분을 「[card number redacted]」로 바꿔 보여 줘서 해시를 옮길 수 없었다. 그 점검은 20:24:27에 다시 돌렸고(위 2번), 20:24:15 출력은 이 파일에 싣지 않았다. 이탈은 앱 안 브라우저에서 새 탭을 앞으로 띄웠다가 되돌아오는 방식으로는 일어나지 않았다(이벤트 0개). 앱 화면의 미리보기 창을 닫았다가 다시 열 때(2번)와 터미널 창을 열었을 때(1번)에만 visibilitychange(hidden 다음 visible)가 왔다. blur와 focus 이벤트는 한 번도 오지 않았다. 따라서 「포커스 잃음」(blur)은 이번에 실제로 일으키지 못했다.

한계: 이번 점검에서 `blur`(포커스 잃음) 이벤트는 실제로 일으키지 못했다. 이벤트 기록 6줄이 모두 `visibilitychange`이고 `blur`와 `focus`는 0개이다. 앱 코드(`lib/leave.ts`)에는 `blur`를 세는 경로가 있으나, 그 경로가 실제 브라우저 동작으로 한 번 세고 중복해 세지 않는지는 확인하지 않았다(확인하지 않음). 숨김(`visibilitychange` hidden)으로 센 횟수 3번은 화면 안내 문구 「3번」과 DB `leave_count=3`이 같았다. 앱 안 브라우저에서 탭 전환은 이벤트를 일으키지 않았다.
