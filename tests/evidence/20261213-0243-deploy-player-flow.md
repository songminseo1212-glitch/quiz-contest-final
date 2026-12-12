> 비밀 값은 [가림]으로 바꿈. 아래 JSON은 도구가 돌려준 출력 원문임.
> 배포 앱(https://quiz-contest-final-eight.vercel.app)에서 시험 계정 `시험응시자A`(사용자가 직접 로그인)로 확인함. 앱 브라우저 `javascript_exec`로 화면의 표지를 읽음.

## 1. 첫 배포판(2885301)에서 찾은 문제: 응시 시작 뒤 화면 전환이 늦음
`start-attempt`를 누른 뒤 100~250ms마다 `attempt-question`이 생겼는지 봄. 4.9초 만에 바뀜(로그는 시각 ms, result, 문항 수, start-attempt 수).
```
{"switchedAtMs":4895,"log":[[254,"",0,1],[1282,"",0,1],[2321,"응시를 시작했습니다.",0,1],[3368,"응시를 시작했습니다.",0,1],[4387,"응시를 시작했습니다.",0,1]],"finalResult":"응시를 시작했습니다."}
```
대회 화면을 5번 받아 온 시간(ms)과 함수가 돈 지역(`x-vercel-id`의 앞 두 칸: 엣지::함수):
```
{"pageFetchMs":[3559,3213,3724,2784,1914],"region":"icn1::iad1::..."}
```
내 PC에서 Supabase까지 응답 시간은 `140, 47, 32, 23, 40`ms(서울 쪽으로 보임). 배포 함수가 미국 동부(`iad1`)에서 돌아 질의마다 왕복이 길고, 페이지가 질의를 순서대로 기다렸음.

## 2. 고친 뒤(5c0b606: `vercel.json`의 `regions: ["icn1"]`, 대회 화면의 읽기를 함께 보냄, 서버 동작의 로그인 확인에서 프로필 조회 뺌)
```
{"pageFetchMs":[531,267,223,340,238,200],"region":"icn1::icn1"}
{"switchedAtMs":738,"q":5,"inside":[4,4,4,4,4],"start":0,"sha":"5c0b606"}
```

## 3. 배포판(5c0b606)에서 응시 흐름 한 바퀴
선택 2개는 정답(`가`), 3개는 오답(`나`)으로 고르고 `submit-answers`를 두 번 연달아 누름. 그 뒤 화면:
```
{"seen":["제출: 2점"],"score":"2","rows":5,"banned":0,"correct":0,"ok":["logout","result","my-answers","my-score","my-answer-row","my-choice","leaderboard-row","rank","name","score","elapsed","build-sha","submitter"],"bad":[],"board":["1 시험응시자A 2 9"]}
```
(`banned`는 `my-answer-row` 안에서 정답, 오답, 맞음, 틀림, ✓를 찾은 행 수. `bad`는 표지 점검 코드 ②에 해당하는 공고에 없는 이름.)

앞선 배포판(2885301)에서도 같은 흐름을 확인함(5문항 안에 선택지 4개씩, 밖 0개, 새로 고침 뒤 같은 순서와 고른 답, 두 번 눌러도 「제출: 4점」만 보임, 공개 전 금지 낱말 0개):
```
{"q":5,"inside":[4,4,4,4,4],"outside":0}
{"start":0,"order":"시험 문항 5|시험 문항 2|시험 문항 3|시험 문항 1|시험 문항 4","checked":[["가4"],["가1"],["가2"],["가0"],["나3"]]}
{"seen":["","제출: 4점"],"myAnswers":1,"score":"4","rows":5,"banned":0,"correct":0}
```

## 4. 로그인하지 않은 요청(쿠키 없이 `fetch`)으로 받은 대회 화면
```
{"status":200,"ids":["result","leaderboard-row","rank","name","score","elapsed","build-sha","submitter"],"rows":[["1","시험응시자A","2","9"]],"hasAt":true,"sha":"5c0b606"}
{"visibleHasAt":false,"exampleTest":false,"rawSamples":["adataOutlet\\\",\\\"children\\\":\\\"$@d\\\"}]}]]}],\\\"p\\\":false,\\\"v\\\":n","ight:1px solid rgba(0,0,0,.3)}@media (prefers-color-scheme:da"]}
```
`hasAt`가 참인 것은 프레임워크가 내려보내는 데이터와 CSS(`@media`)의 `@`이고, 눈에 보이는 글과 `example.test`에는 없음.

## 5. 시험 데이터 정리(execute_sql, 제목이 `[시험]`으로 시작하고 출제자가 `@example.test` 계정인 대회와 그에 딸린 행만)
```
[{"responses":20,"items":25,"attempts":5,"questions":30,"sources":6,"contests":6}]
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
