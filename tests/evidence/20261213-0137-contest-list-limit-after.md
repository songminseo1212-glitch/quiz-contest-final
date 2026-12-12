> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 고친 뒤 판의 로컬 첫 화면(http://localhost:3000/, 시험출제자A로 로그인). DB의 시험 대회 1013개는 고치기 전과 같다.
```
5c08ebf fix: 첫 화면 목록이 1000개에서 잘리지 않게 쪽을 이어 읽어 전부 모음 (공고 2.6.1항 12/04 보완, 작업 4)
$ javascript_tool (첫 화면): contest-link 개수, 서로 다른 주소 개수, 상태별 개수, 단추 글, 마지막 줄
{"links":1013,"uniqueHrefs":1013,"states":{"시작 전":1011,"끝남":1,"진행 중":1},"buttons":["로그아웃","대회 저장"],"titles":["[시험] 개수 확인 855","[시험] 개수 확인 519","[시험] 개수 확인 983"],"last":"[시험] 지금 이 분\n진행 중, 2026-12-13 01:35 ~ 2026-12-13 02:05"}
$ npx vitest run

 RUN  v5.1.2 D:/2601947_송민서/quiz-final


 Test Files  10 passed (10)
      Tests  118 passed (118)
   Start at  01:37:45
   Duration  3.52s (tests 88%, import 9%, transform 2%, worker 1%)

    Isolate  10 workers spawned · ~275ms startup each (spawn + environment, per file)
             at least ~275ms faster with isolate: false — reuses workers across files instead of one per file

```
