798ad8f docs: 사용자가 직접 찍은 화면 캡처 11장을 증거 폴더에 넣음(비밀 값이 보이지 않음을 사용자가 확인)

> 비밀 값은 [가림]으로 바꿈(이 파일에는 가릴 값이 없었음). 그 밖의 출력은 원문 그대로임. Playwright 실행 결과는 도구가 문자열 하나로 돌려준 것이라 그 안의 `\n`만 줄바꿈으로 풀었고, Supabase 조회는 도구가 감싼 경고 글을 빼고 결과 행만 옮겼음.
> 대상: 배포 앱 https://quiz-contest-final-eight.vercel.app, 판(build-sha) 798ad8f. 이 파일은 15:03에 만듦.
> 시험 항목: 공고 2.2절 5번(종료 직전에 응시를 시작해도 응시 시작 뒤 5분이 주어지고, 그 안에 내면 지각이 아님). PLAN 작업 11 2단계의 응시자 C.

## 1. 대회 만들기 (시험출제자A, 14:48~14:49)

- 대회 `[시험] 종료 직전 응시`, id `078dbc8d-00ef-40d9-8d0b-f131fbb9be6e`. 만든 때 14:48:54(PC 시계, 한국 시각).
- 입력한 시각: `2026-12-13T14:54` ~ `2026-12-13T15:00`(길이 6분). 사용자 지시는 「시작은 만든 뒤 약 4분 30초」였으나 시각 칸이 분 단위라 올림해 만든 뒤 5분 6초 뒤로 잡혔다.
- 문항 5개를 손으로 입력해 저장했고(AI 초안은 쓰지 않음) 5개 모두 승인했다(자료 저장 「저장함」, 문항 5회 「저장함」, 승인 5회 「승인함」).

DB 값(Supabase MCP, 시험출제자A의 대회, 14:49:17):

```
starts_at 2026-12-13 05:54:00+00   (한국 시각 14:54:00)
ends_at   2026-12-13 06:00:00+00   (한국 시각 15:00:00)
length 00:06:00, approved 5, db_now 2026-12-13 05:49:17+00
```

한국 시각은 UTC에 9시간을 더한 값이다. 응시자가 종료 1분 전에 시작하려면 14:59:00 직후여야 한다.

## 2. 응시 시작 (시험응시자A, 사용자가 직접 로그인한 Playwright 세션)

14:59:02에 `start-attempt`를 눌렀다(출력 원문, 대회 화면은 응시 시작 전부터 열어 둠):

```
header: 퀴즈 대회 첫 화면 시험응시자A(응시자) 로그아웃
build-sha: 798ad8f
PC now(KST): 2026-12-13T14:53:38.320, start-attempt 개수: 1
클릭 직전 PC(KST): 2026-12-13T14:59:02.073
start->questions ms: 1850, result: 응시를 시작했습니다.
attempt-question: 5, answer-choice: 20, submit-answers: 1
이탈 안내 글: 응시 화면을 0번 벗어났습니다. 이 횟수는 출제자에게 보입니다.
남은 시간 글: 남은 시간: 5분 00초
```

## 3. 대회 종료 뒤 제출 (15:00:06~15:00:09)

종료(15:00:00) 6초 뒤, 새로고침 없이 같은 화면에서 문항을 확인하고 5문항을 골라 제출했다. 4문항은 정답으로, 「한글을 만든 사람은 누구인가?」는 일부러 오답(이순신)으로 골랐다.

```
### 응시 중 화면 [14:59:18.222]
① 이 화면에 있는 공고 표지 7개: logout, attempt-question, answer-choice, submit-answers, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
[15:00:06.298] 대회 종료(15:00:00) 뒤, 새로고침 없이: attempt-question 5, answer-choice 20, submit-answers 1
남은 시간 글: 남은 시간: 3분 58초
[15:00:06.480] 고른 답 5개(4개 정답, 한글 문항은 일부러 오답)
[15:00:09.032] result: 제출: 4점
my-score: 4, leaderboard-row: 1 => 1 시험응시자A 4 63
my-answer-row: 5, my-choice: 태양 / 100도 / 서울 / 이순신 / 혈액을 온몸으로 보낸다, correct-choice(공개 전): 0
금지 낱말(정답,오답,맞음,틀림,✓): (없으면 빈칸)
```

(이 출력의 「응시 중 화면」 표지 점검 줄은 `20261213-1503-testid-screens.md`에도 같은 것을 둔다.)

## 4. DB 값 (Supabase MCP, 15:00:16)

```
select a.started_at, a.submitted_at, c.ends_at, a.submitted_at > c.ends_at as submitted_after_end, a.submitted_at - a.started_at as elapsed, a.started_at + interval '5 minutes' as deadline, a.submitted_at <= a.started_at + interval '5 minutes' as within_limit, a.is_late, a.score, (select count(*) from qz_responses r where r.attempt_id=a.id) responses, (select count(*) from qz_responses r join qz_questions q on q.id=r.question_id where r.attempt_id=a.id and r.choice=q.correct_choice) correct_answers, now() db_now from qz_attempts a join qz_contests c on c.id=a.contest_id where c.title='[시험] 종료 직전 응시';
[{"started_at":"2026-12-13 05:59:03.077147+00","submitted_at":"2026-12-13 06:00:06.749257+00","ends_at":"2026-12-13 06:00:00+00","submitted_after_end":true,"elapsed":"00:01:03.67211","deadline":"2026-12-13 06:04:03.077147+00","within_limit":true,"is_late":false,"score":4,"responses":5,"correct_answers":4,"db_now":"2026-12-13 06:00:16.398882+00"}]
```

순위표 함수:

```
select * from qz_leaderboard((select id from qz_contests where title='[시험] 종료 직전 응시'));
[{"rank":1,"display_name":"시험응시자A","score":4,"elapsed":63}]
```

## 5. 판정

- 시작(DB `started_at`)은 한국 시각 14:59:03.077이다. 응시 시작 눌림(PC 14:59:02.073)과 DB 기록(14:59:03.077)은 1.0초 차이다. 눌린 뒤 문항이 보이기까지 1850ms 걸렸으므로 요청 시간과 PC, DB 시계의 차이가 섞인 값으로 보이지만, 어느 쪽이 얼마인지는 따로 재지 않음.
- 제출(`submitted_at`)은 15:00:06.749로 대회 종료(15:00:00)보다 6.7초 늦었다. 그래도 응시 시작 5분 뒤(`deadline` 06:04:03, 한국 시각 15:04:03)보다 앞이라 `within_limit` true, `is_late` false로 접수됐다.
- 점수 4가 맞다(정답 4개, 오답 1개). 걸린 시간 63.67초가 순위표에 63(내림)으로 나온다.
- 순위표에 1행으로 들어갔다. 대회가 끝난 뒤에 낸 제출이라도 응시 시작 뒤 5분 안이면 순위표에 들어가는 것이 공고 2.2절 5번과 맞다.
- 코드는 고치지 않았다.

## 6. 한계

- 이 대회에는 응시자가 한 명뿐이라 지각 응시와 섞인 순위표는 확인하지 않았다.
- 공개 시각(종료 + 5분 = 15:05) 뒤 화면은 이 대회에서 보지 않았다.
- 응시 시작 눌림을 14:59:02로 겨냥했을 뿐, 「종료 1분 전」의 한계 경계(예: 종료 1초 전)는 시험하지 않았다.
- 캡처: `20261213-1500-종료직전응시-응시자-제출뒤-4점.png`(제출 뒤 화면 전체). 내 점수 4, 내가 고른 답 5개, 「문항별 결과와 정답은 정답 공개 시각 뒤에 볼 수 있습니다.」, 순위표 1행(시험응시자A, 4점, 63초)이 보인다.
