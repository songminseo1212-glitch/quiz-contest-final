> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임. 응답 본문은 줄이지 않았음.
> 준비(로그인, 대회, 응시)는 supabase-js로 하고, 아래 각 [항목]은 `fetch`로 PostgREST(`/rest/v1/rpc/...`, `/rest/v1/<표>`)에 직접 보낸 요청과 응답 원문임. 사용자 토큰과 키는 출력하지 않음.
```
f0352c6 feat: 제출, 지각, 점수, 내 답안, 화면 이탈, 순위표, 응시 목록 완료(006_reads.sql 적용, 시험 32개 통과, 전체 239개), 증거와 대장 (작업 7)
$ node rest-check.tmp.mjs (임시 스크립트, 실행 뒤 삭제)
# 준비: 대회 1개, 승인 문항 5개, 응시 3개(A, B 진행 중, C 제출). C의 제출 결과 = [{"score":3,"is_late":false}]

===== 1. qz_my_result: 정답 공개 전 =====
[1-a 진행 중인 대회(공개 전), 제출한 playerC]
  POST /rest/v1/rpc/qz_my_result  사용자=playerC  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 200  [{"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":1,"body":"시험 문항 4","my_choice_text":"가3","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":2,"body":"시험 문항 1","my_choice_text":"가0","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":3,"body":"시험 문항 5","my_choice_text":"가4","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":4,"body":"시험 문항 3","my_choice_text":"나2","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":5,"body":"시험 문항 2","my_choice_text":"나1","correct_choice_text":null}]
[1-a2 같은 응시자가 문항 표를 직접 읽음]
  GET /rest/v1/qz_questions?select=*&contest_id=eq.db64ea90-d4d8-418a-801f-e7d2fb638074  사용자=playerC
  -> HTTP 200  []

===== 2. qz_record_leave =====
[2-a 자기 응시(진행 중) 1번째]
  POST /rest/v1/rpc/qz_record_leave  사용자=playerA  본문={"p_attempt_id":"2f6b0c3a-a36b-4689-9140-6ba20f0b473f"}
  -> HTTP 200  1
[2-a 자기 응시(진행 중) 2번째]
  POST /rest/v1/rpc/qz_record_leave  사용자=playerA  본문={"p_attempt_id":"2f6b0c3a-a36b-4689-9140-6ba20f0b473f"}
  -> HTTP 200  2
[2-b 남의 응시(playerB의 응시)]
  POST /rest/v1/rpc/qz_record_leave  사용자=playerA  본문={"p_attempt_id":"ab931164-a950-438d-8de8-eea10607cbad"}
  -> HTTP 400  {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:응시 중인 내 응시가 아닙니다."}
[2-c 제출한 뒤(playerC의 자기 응시)]
  POST /rest/v1/rpc/qz_record_leave  사용자=playerC  본문={"p_attempt_id":"114279dd-ee90-42eb-a695-7434ee1efa16"}
  -> HTTP 400  {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:응시 중인 내 응시가 아닙니다."}
[2-d 임의의 숫자 넣기: 없는 인자 p_count]
  POST /rest/v1/rpc/qz_record_leave  사용자=playerA  본문={"p_attempt_id":"2f6b0c3a-a36b-4689-9140-6ba20f0b473f","p_count":99}
  -> HTTP 404  {"code":"PGRST202","details":"Searched for the function public.qz_record_leave with parameters p_attempt_id, p_count or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache.","hint":"Perhaps you meant to call the function public.qz_record_leave(p_attempt_id)","message":"Could not find the function public.qz_record_leave(p_attempt_id, p_count) in the schema cache"}
[2-e 임의의 숫자 넣기: 응시 id 자리에 숫자]
  POST /rest/v1/rpc/qz_record_leave  사용자=playerA  본문={"p_attempt_id":99}
  -> HTTP 400  {"code":"22P02","details":null,"hint":null,"message":"invalid input syntax for type uuid: \"99\""}
[2-f 줄이기: 표를 직접 고침(leave_count 0)]
  PATCH /rest/v1/qz_attempts?id=eq.2f6b0c3a-a36b-4689-9140-6ba20f0b473f  사용자=playerA  본문={"leave_count":0}
  -> HTTP 403  {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.qz_attempts TO authenticated;","message":"permission denied for table qz_attempts"}
[2-g 임의의 숫자: 표를 직접 고침(leave_count 99)]
  PATCH /rest/v1/qz_attempts?id=eq.2f6b0c3a-a36b-4689-9140-6ba20f0b473f  사용자=playerA  본문={"leave_count":99}
  -> HTTP 403  {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.qz_attempts TO authenticated;","message":"permission denied for table qz_attempts"}
[2-h 로그인하지 않음]
  POST /rest/v1/rpc/qz_record_leave  사용자=anon  본문={"p_attempt_id":"2f6b0c3a-a36b-4689-9140-6ba20f0b473f"}
  -> HTTP 401  {"code":"42501","details":null,"hint":null,"message":"permission denied for function qz_record_leave"}
# DB(admin) 확인: A=2 (기대 2), B=0 (기대 0), C=0 (기대 0)

===== 3. qz_attempt_list =====
[3-a 그 대회를 만든 출제자(setterA)]
  POST /rest/v1/rpc/qz_attempt_list  사용자=setterA  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 200  [{"display_name":"시험응시자A","started_at":"2026-12-12T17:26:38.91459+00:00","submitted_at":null,"score":null,"is_late":null,"leave_count":2}, 
 {"display_name":"시험응시자B","started_at":"2026-12-12T17:26:38.943199+00:00","submitted_at":null,"score":null,"is_late":null,"leave_count":0}, 
 {"display_name":"시험응시자C","started_at":"2026-12-12T17:26:38.974497+00:00","submitted_at":"2026-12-12T17:26:39.041447+00:00","score":3,"is_late":false,"leave_count":0}]
[3-b 다른 출제자(setterB)]
  POST /rest/v1/rpc/qz_attempt_list  사용자=setterB  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 400  {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:그 대회의 출제자만 볼 수 있습니다."}
[3-c 응시자(playerA, 진행 중)]
  POST /rest/v1/rpc/qz_attempt_list  사용자=playerA  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 400  {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:그 대회의 출제자만 볼 수 있습니다."}
[3-d 응시자(playerC, 제출함)]
  POST /rest/v1/rpc/qz_attempt_list  사용자=playerC  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 400  {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:그 대회의 출제자만 볼 수 있습니다."}
[3-e 로그인하지 않음]
  POST /rest/v1/rpc/qz_attempt_list  사용자=anon  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 401  {"code":"42501","details":null,"hint":null,"message":"permission denied for function qz_attempt_list"}
[3-f 다른 출제자가 응시 표를 직접 읽음]
  GET /rest/v1/qz_attempts?select=id&contest_id=eq.db64ea90-d4d8-418a-801f-e7d2fb638074  사용자=setterB
  -> HTTP 200  []
[3-g 그 출제자도 답안 표는 못 읽음]
  GET /rest/v1/qz_responses?select=*  사용자=setterA
  -> HTTP 200  []

===== 1 (이어서). 종료 뒤, 정답 공개 시각 전후 =====
[1-b 종료는 지났고 공개 전(종료 + 5분 전)]
  POST /rest/v1/rpc/qz_my_result  사용자=playerC  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 200  [{"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":1,"body":"시험 문항 4","my_choice_text":"가3","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":2,"body":"시험 문항 1","my_choice_text":"가0","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":3,"body":"시험 문항 5","my_choice_text":"가4","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":4,"body":"시험 문항 3","my_choice_text":"나2","correct_choice_text":null}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":false,"position":5,"body":"시험 문항 2","my_choice_text":"나1","correct_choice_text":null}]
[1-c 정답 공개 시각이 지난 뒤(대조용)]
  POST /rest/v1/rpc/qz_my_result  사용자=playerC  본문={"p_contest_id":"db64ea90-d4d8-418a-801f-e7d2fb638074"}
  -> HTTP 200  [{"score":3,"is_late":false,"elapsed":0,"revealed":true,"position":1,"body":"시험 문항 4","my_choice_text":"가3","correct_choice_text":"가3"}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":true,"position":2,"body":"시험 문항 1","my_choice_text":"가0","correct_choice_text":"가0"}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":true,"position":3,"body":"시험 문항 5","my_choice_text":"가4","correct_choice_text":"가4"}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":true,"position":4,"body":"시험 문항 3","my_choice_text":"나2","correct_choice_text":"가2"}, 
 {"score":3,"is_late":false,"elapsed":0,"revealed":true,"position":5,"body":"시험 문항 2","my_choice_text":"나1","correct_choice_text":"가1"}]

# 정리: 이 스크립트가 만든 대회(id db64ea90-d4d8-418a-801f-e7d2fb638074)와 그 응시, 답안, 문항, 자료만 지움
exit=0
```

## 정리 확인 (적용 뒤 DB 행 수, execute_sql)
```
[{"contests":0,"attempts":0,"items":0,"responses":0,"questions":0,"sources":0}]
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
