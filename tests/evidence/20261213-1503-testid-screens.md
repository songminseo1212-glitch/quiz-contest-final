798ad8f docs: 사용자가 직접 찍은 화면 캡처 11장을 증거 폴더에 넣음(비밀 값이 보이지 않음을 사용자가 확인)

> 비밀 값은 [가림]으로 바꿈(이 파일에는 가릴 값이 없었음). 그 밖의 출력은 원문 그대로임. Playwright 실행 결과는 도구가 문자열 하나로 돌려준 것이라 그 안의 `\n`만 줄바꿈으로 풀었음.
> 대상: 배포 앱 https://quiz-contest-final-eight.vercel.app, 판(build-sha) 798ad8f. 이 파일은 15:03에 만듦.
> 방법: 공고 2.6.11항의 점검 코드(`ALL` 목록과 ①②줄 `console.log`)를 한 글자도 고치지 않고 `page.evaluate`로 실행하고, Playwright의 `console` 이벤트로 그 출력을 잡았다. 사람이 크롬 콘솔에 붙여 넣은 것은 아님.
> 이 점검은 표지 이름의 철자와 「이 화면에 있는지」만 본다. 점검 결과가 채점 통과를 뜻하지 않는다(공고, TEST-PLAN 1장). 개수, 위치, 숫자만 썼는지는 따로 보지 않았다.
> 출제자 화면은 시험출제자A, 응시자 화면은 시험응시자A로 했고(사용자가 직접 로그인), 시각은 PC 시계(한국 시각)이다.

## 출제자 화면 4개

### 1. 출제자 첫 화면(대회 개최 폼, 로그인한 출제자), 14:49:28

```
url: https://quiz-contest-final-eight.vercel.app/
① 이 화면에 있는 공고 표지 9개: logout, contest-title, contest-starts, contest-ends, contest-save, contest-link, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
```

### 2. 출제자 대회 화면, 시작 전(문항 넣기, 자료, 승인): `[시험] 종료 직전 응시`, 문항 5개 모두 승인한 상태, 14:49:30

```
url: https://quiz-contest-final-eight.vercel.app/contests/078dbc8d-00ef-40d9-8d0b-f131fbb9be6e
① 이 화면에 있는 공고 표지 17개: logout, question-body, question-choice-1, question-choice-2, question-choice-3, question-choice-4, question-correct, question-save, source-text, source-save, ai-draft, question-criterion, question-evidence, question-evidence-source, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
```

이 화면의 ①에는 `question-approve`가 없다. 승인하지 않은 문항(초안)이 있을 때만 보이기 때문이다(다음 3번).

### 3. 같은 화면, 초안 1개를 임시로 저장한 뒤(승인 단추가 보임), 14:49:45

```
임시 초안 저장 result: 저장함, question-approve 개수: 1
① 이 화면에 있는 공고 표지 18개: logout, question-body, question-choice-1, question-choice-2, question-choice-3, question-choice-4, question-correct, question-save, source-text, source-save, ai-draft, question-criterion, question-evidence, question-evidence-source, question-approve, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
임시 초안 카드 단추: 승인, 고치기, 지우기
지운 뒤 result: 지움, 초안 글자 남음: false
지운 뒤 승인한 문항: 승인한 문항(5개)
```

### 4. 출제자 대회 화면, 시작 뒤(응시 목록, `leave-count`): `[시험] 배포 기본 기능 확인`, 14:50:53

```
url: https://quiz-contest-final-eight.vercel.app/contests/83ada80f-2e75-418e-abee-943981ce7d1a
① 이 화면에 있는 공고 표지 10개: logout, leave-count, result, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함

leave-count 값: ["0"]
```

## 응시자 화면 2개 (`[시험] 종료 직전 응시`, 대회 화면)

### 5. 응시 중, 14:59:18

```
① 이 화면에 있는 공고 표지 7개: logout, attempt-question, answer-choice, submit-answers, result, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
```

### 6. 제출 뒤, 15:00:09

```
① 이 화면에 있는 공고 표지 13개: logout, result, my-answers, my-score, my-answer-row, my-choice, leaderboard-row, rank, name, score, elapsed, build-sha, submitter
② 공고에 없는 이름(오타 의심) 0개: 없음
이 화면에 있어야 할 표지가 ①에 모두 있는지 공고 2.6절 목록과 비교해 확인함
```

제출 뒤 화면에 `correct-choice`가 없는 것은 정답 공개 시각(종료 + 5분 = 15:05) 전이기 때문이다(`correct-choice` 개수 0, 같은 시험의 `20261213-1503-end-near-attempt.md`의 3번).

## 판정과 한계

- 6개 화면 모두 ②줄이 「없음」(0개)이다. 공고에 없는 이름은 하나도 쓰이지 않았다.
- `leave-count`는 응시자 화면(5번, 6번)에는 없고 출제자의 시작 뒤 화면(4번)에만 있다. 공고 2.6절은 위치를 출제자 화면의 응시 목록이라고 한다. 응시 중 화면에는 「응시 화면을 0번 벗어났습니다. 이 횟수는 출제자에게 보입니다.」라는 글만 있다(`20261213-1503-end-near-attempt.md`의 2번). 4번의 `leave-count` 값은 「0」이다.
- 개최 폼 표지(`contest-title`, `contest-starts`, `contest-ends`, `contest-save`)는 1번에 있다. 점검 코드의 `ALL`에 있는 `contest-new`는 앱이 쓰지 않으며 어느 화면에도 나타나지 않았다. 공고 2.6.2~2.6.9항이 이 이름을 요구하는지는 이번에 비교하지 않았다.
- 응시 시작 전 응시자 화면(`start-attempt`가 있는 화면), 로그인 화면, 로그아웃(외부인) 첫 화면, 정답 공개 뒤 화면, 출제자의 시작 뒤 화면에 응시자가 둘 이상 있는 경우는 이번 점검에 넣지 않았다(다른 증거 파일에 있는 것은 그쪽을 본다).
- 4번의 「시작 뒤」 화면은 대회가 이미 끝난 상태(상태 「끝남」)에서 본 것이다. 진행 중인 대회 화면은 이번에 점검하지 않았다.
