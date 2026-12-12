> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 공고 12/04 보완 2번(기말 과제 공고 261204.md 237~239줄): 「대회가 50개 있어도 목록이 1개 화면에 모두 보이게 함(쪽 나누기, 「더 보기」 단추, 개수 제한을 두지 않음)」.
> 고치기 전 판의 로컬 첫 화면(http://localhost:3000/, 시험출제자A로 로그인)을 읽은 결과다. DB에는 Supabase MCP execute_sql로 시험 대회 1013개를 넣었다(제목이 모두 [시험]으로 시작).
```
8821050 docs: 역할 고르기 화면 캡처를 증거 대장에 연결, 질문 Q7 답 기록
$ execute_sql: select count(*) as total, count(*) filter (where title like '[시험]%') as test_titles from public.qz_contests;
[{"total":1013,"test_titles":1013}]
$ javascript_tool (첫 화면): contest-link 개수, 상태별 개수, 첫 줄
{"links":1000,"states":{"끝남":1,"시작 전":999},"buttons":["로그아웃","대회 저장"],"first":"[시험] 끝난 대회\n끝남, 2026-12-12 23:36 ~ 2026-12-13 00:36","hasEnded":true}
```
