798ad8f docs: 사용자가 직접 찍은 화면 캡처 11장을 증거 폴더에 넣음(비밀 값이 보이지 않음을 사용자가 확인)

> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임. Playwright 실행 결과는 도구가 문자열 하나로 돌려준 것이라 그 안의 `\n`만 줄바꿈으로 풀었음.
> 대상: 배포 앱 https://quiz-contest-final-eight.vercel.app, 판(build-sha) 798ad8f. 시험응시자가 아니라 시험출제자A(사용자가 직접 로그인한 Playwright 세션)로 했고, 시험한 때는 2026-12-13 14:50~14:52(PC 시계, 한국 시각). 이 파일은 15:03에 만듦.
> 시험 항목: 공고 2.2절 3번(시작 뒤에는 문항과 자료를 바꿀 수 없음), 2.4절. PLAN 작업 11 4단계, TEST-PLAN 4-T3의 (나)와 (다).
> 대상 대회: `[시험] 배포 기본 기능 확인`(id `83ada80f-2e75-418e-abee-943981ce7d1a`, 시작 14:00 지남, 상태 「끝남」), 문항 5개 모두 승인된 상태.
> REST 요청의 토큰: 로그인 쿠키에서 access_token을 Playwright 코드 안에서만 꺼내 `Authorization: Bearer [가림]` 머리글에 붙였고, 값을 출력하지 않았음. 그래서 아래 요청 원문에는 토큰, 비밀번호, Authorization 머리글 값이 없음(찾아서 지운 것도 없음). `apikey` 머리글은 공개 키(publishable)이며 여기에는 적지 않았음.

## 1. 화면: 시작 뒤 출제자 화면 (14:50:11)

`/contests/83ada80f-2e75-418e-abee-943981ce7d1a`를 시험출제자A로 열어 센 값:

```
source-text 0, source-save 0, ai-draft 0, question-body 0, question-choice-1 0, question-save 0, question-approve 0, question-correct 0, question-criterion 0, question-evidence 0, question-evidence-source 0, contest-title 0, contest-starts 0, contest-ends 0, contest-save 0, leave-count 1, start-attempt 0
main 안 input/textarea/select: 0개, main 안 단추: 없음
제목: 「문항(읽기 전용, 5개)」, 「응시 목록(1명)」, 「순위표」
응시 목록 행: 시험응시자A 14:04 14:04 3 제때 0
```

판정: 입력 칸과 단추가 모두 숨겨져 있다(공고 2.4절의 「숨김」 방식). 눌러서 result가 「막힘」으로 시작하는 방식은 이 화면에서는 쓸 수 없다(누를 단추가 없음).

## 2. 시험 전 DB 값 (before, Supabase MCP)

```
[{"questions":5,"approved":5,"questions_hash":"17eb2742e90669152bfa38211e7b8197","source_hash":"157b0518afb1224c4c7e4890fac2eb83","contest":"[시험] 배포 기본 기능 확인 | 2026-12-13 05:00:00+00 | 2026-12-13 05:30:00+00"}]
```

`questions_hash`는 문항마다 `id||body||approved||correct_choice||evidence`를 id 순서로 이어 붙여 md5로 줄인 값이고, `source_hash`는 자료 본문의 md5이다.

## 3. REST 직접 요청 (14:50:39, 시험출제자A 토큰)

Supabase 주소 `https://rcqtljhtlshcbffeziay.supabase.co`. 준비로 이 대회의 문항을 읽은 요청은 상태 200, 문항 5개, 승인 5개였다. 문항 id는 `bb705ddd-9f51-4ed8-a968-14d6768bf781`(첫 문항).

```
1) 자료 저장(승인이 풀릴 수 있는 길)
  POST /rest/v1/rpc/qz_save_source {"p_contest_id":"83ada80f-2e75-418e-abee-943981ce7d1a","p_body":"시작 뒤에 바꾼 자료"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 자료를 바꿀 수 없습니다."}
2) 새 문항 저장
  POST /rest/v1/rpc/qz_save_question {"p_contest_id":"83ada80f-2e75-418e-abee-943981ce7d1a","p_id":null,"p_body":"시작 뒤 새 문항","p_choices":["가","나","다","라"],"p_correct_choice":1,"p_criterion":"","p_evidence":"서울은 대한민국의 수도이다.","p_evidence_source":"시험","p_origin":"manual"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 문항을 저장할 수 없습니다."}
3) 승인된 문항 수정(저장하면 승인이 취소되는 길)
  POST /rest/v1/rpc/qz_save_question {"p_contest_id":"83ada80f-2e75-418e-abee-943981ce7d1a","p_id":"bb705ddd-9f51-4ed8-a968-14d6768bf781","p_body":"바꾼 본문","p_choices":["가","나","다","라"],"p_correct_choice":2,"p_criterion":"","p_evidence":"서울은 대한민국의 수도이다.","p_evidence_source":"시험","p_origin":"manual"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 문항을 저장할 수 없습니다."}
4) 문항 삭제
  POST /rest/v1/rpc/qz_delete_question {"p_id":"bb705ddd-9f51-4ed8-a968-14d6768bf781"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 문항을 지울 수 없습니다."}
5) 문항 승인
  POST /rest/v1/rpc/qz_approve_question {"p_id":"bb705ddd-9f51-4ed8-a968-14d6768bf781"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 문항을 승인할 수 없습니다."}
6) 대회 시작 시각 고치기
  POST /rest/v1/rpc/qz_update_contest {"p_id":"83ada80f-2e75-418e-abee-943981ce7d1a","p_title":"[시험] 배포 기본 기능 확인","p_starts_at":"2026-12-20T00:00:00+00:00","p_ends_at":"2026-12-20T01:00:00+00:00"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 고칠 수 없습니다."}
7) 대회 종료 시각만 고치기(제목과 시작은 그대로)
  POST /rest/v1/rpc/qz_update_contest {"p_id":"83ada80f-2e75-418e-abee-943981ce7d1a","p_title":"[시험] 배포 기본 기능 확인","p_starts_at":"2026-12-13T05:00:00+00:00","p_ends_at":"2026-12-13T06:30:00+00:00"}
  => 상태 400 {"code":"P0001","details":null,"hint":null,"message":"QZ_BLOCKED:시작한 대회는 고칠 수 없습니다."}
8) 표 직접 고치기: 승인 취소 PATCH
  PATCH /rest/v1/qz_questions?id=eq.bb705ddd-9f51-4ed8-a968-14d6768bf781 {"approved":false}
  => 상태 403 {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.qz_questions TO authenticated;","message":"permission denied for table qz_questions"}
9) 표 직접 지우기: DELETE 문항
  DELETE /rest/v1/qz_questions?id=eq.bb705ddd-9f51-4ed8-a968-14d6768bf781
  => 상태 403 {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT DELETE ON public.qz_questions TO authenticated;","message":"permission denied for table qz_questions"}
10) 표 직접 넣기: POST 문항
  POST /rest/v1/qz_questions {"contest_id":"83ada80f-2e75-418e-abee-943981ce7d1a","body":"x","choices":["a","b","c","d"],"correct_choice":1}
  => 상태 403 {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT INSERT ON public.qz_questions TO authenticated;","message":"permission denied for table qz_questions"}
11) 표 직접 고치기: PATCH 대회 종료 시각
  PATCH /rest/v1/qz_contests?id=eq.83ada80f-2e75-418e-abee-943981ce7d1a {"ends_at":"2026-12-13T07:00:00+00:00"}
  => 상태 403 {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.qz_contests TO authenticated;","message":"permission denied for table qz_contests"}
12) 표 직접 고치기: PATCH 자료
  PATCH /rest/v1/qz_sources?contest_id=eq.83ada80f-2e75-418e-abee-943981ce7d1a {"body":"직접 바꾼 자료"}
  => 상태 403 {"code":"42501","details":null,"hint":"Grant the required privileges to the current role with: GRANT UPDATE ON public.qz_sources TO authenticated;","message":"permission denied for table qz_sources"}
```

판정: 함수 7개 요청은 모두 400 `QZ_BLOCKED`로 막혔고, 표 직접 쓰기 5개는 모두 403 `42501`로 막혔다(쓰기 권한이 처음부터 없음).

앱에 승인 취소 전용 함수나 단추는 없다. 승인이 풀리는 길은 자료 저장과 문항 수정뿐이고, 둘 다 위 1번과 3번에서 막혔다.

## 4. 서버 동작 직접 요청 (14:51:51)

화면이 실제로 보내는 서버 동작(Server Action) 요청 4개를, 시작 전 대회(`[시험] 종료 직전 응시`, id `078dbc8d-00ef-40d9-8d0b-f131fbb9be6e`)의 화면에서 잡았다. 같은 요청의 대회 id와 문항 id만 시작 뒤 대회(`83ada80f-…`)와 `bb705ddd-…`로 바꿔, 로그인한 브라우저 안에서 `fetch`로 다시 보냈다(쿠키는 브라우저가 붙이고 코드는 보지 않음). 잡는 과정에서 시작 전 대회에 임시 문항 1개를 저장했다가 승인하고 지웠다(대회 화면 결과: 저장함, 승인함, 지움. 지운 뒤 「승인한 문항(5개)」).

```
1) 대회 고치기(updateContest)
  보낸 본문 앞부분: ------WebKitFormBoundary6LQLy6qUkIfQ1hOj\nContent-Disposition: form-data; name="_1_id"\n\n83ada80f-2e75-418e-abee-943981ce7d1a\n------WebKitFormBoundary6LQLy6qUkIfQ1hOj\nContent-Disposition: form-data; name="_1_title"\n\n[시험] 배포 기본 기능 확인\n------WebKitFormBound
  => 상태 200 0:{"a":"$@1","q":"","i":false,"b":"D5Gz2VbrxE1dOaAkGyFvY"}\n1:{"result":"막힘: 시작한 대회는 고칠 수 없습니다.","title":"[시험] 배포 기본 기능 확인","starts":"2026-12-13T14:54","ends":"2026-12-13T15:00"}\n
2) 문항 저장(saveQuestion, 새 문항)
  보낸 본문 앞부분: [{"contestId":"83ada80f-2e75-418e-abee-943981ce7d1a","id":null,"body":"임시: 서버 요청 확인","choices":["1","2","3","4"],"correct":2,"criterion":"","evidence":"서울은 대한민국의 수도이다.","evidenceSource":"시험 자료","origin":"manual","sourceText":"서울은 대한민국의 수도이다.\n물은 섭씨 100도에서 끓는다.
  => 상태 200 0:{"a":"$@1","q":"","i":false,"b":"D5Gz2VbrxE1dOaAkGyFvY"}\n1:{"result":"막힘: 시작한 대회는 자료를 바꿀 수 없습니다.","ok":false}\n
3) 문항 승인(approveQuestion)
  보낸 본문 앞부분: ["83ada80f-2e75-418e-abee-943981ce7d1a","bb705ddd-9f51-4ed8-a968-14d6768bf781"]
  => 상태 200 0:{"a":"$@1","q":"","i":false,"b":"D5Gz2VbrxE1dOaAkGyFvY"}\n1:{"result":"막힘: 시작한 대회는 문항을 승인할 수 없습니다.","ok":false}\n
4) 문항 지우기(deleteQuestion)
  보낸 본문 앞부분: ["83ada80f-2e75-418e-abee-943981ce7d1a","bb705ddd-9f51-4ed8-a968-14d6768bf781"]
  => 상태 200 0:{"a":"$@1","q":"","i":false,"b":"D5Gz2VbrxE1dOaAkGyFvY"}\n1:{"result":"막힘: 시작한 대회는 문항을 지울 수 없습니다.","ok":false}\n
```

판정: 서버 동작 4개는 모두 상태 200이지만 본문의 `result`가 「막힘: …」이고 `ok`가 false이다. 서버 동작은 오류 코드가 아니라 본문의 「막힘」 글로 알린다.

주의할 점 두 가지.

- 1번 응답의 `starts`, `ends`(`14:54`, `15:00`)는 시작 뒤 대회(14:00~14:30)의 값이 아니라 시작 전 대회의 화면에서 잡은 양식의 시각이다. 보낸 본문에서 바꾼 것은 대회 id와 제목뿐이므로 시각은 시작 전 대회의 값 그대로 보낸 것으로 보인다(본문 앞부분에는 시각 칸이 잘려 있어 직접 보이지는 않음, 추정). 그래도 서버는 대회가 시작했다는 이유로 막았고, 시작 뒤 대회의 DB 값은 아래 5번처럼 그대로이다.
- 2번(문항 저장)은 문항 저장에 앞서 자료를 먼저 저장하는 단계에서 막혔다. 문항 저장 단계 자체는 위 3번의 REST 요청 2번과 3번에서 따로 막힌 것을 확인했다.

## 5. 시험 뒤 DB 값 (after, 서버 동작 뒤 after2, Supabase MCP)

REST 요청 직후(14:50:39 뒤)와 서버 동작 직후(14:52:01) 두 번 조회했다. 값은 같았다.

```
[{"snap":"after","questions_hash":"17eb2742e90669152bfa38211e7b8197","questions":5,"approved":5,"source_hash":"157b0518afb1224c4c7e4890fac2eb83","contest":"[시험] 배포 기본 기능 확인 | 2026-12-13 05:00:00+00 | 2026-12-13 05:30:00+00"}]
[{"snap":"after2","questions_hash":"17eb2742e90669152bfa38211e7b8197","questions":5,"approved":5,"source_hash":"157b0518afb1224c4c7e4890fac2eb83","contest":"[시험] 배포 기본 기능 확인 | 2026-12-13 05:00:00+00 | 2026-12-13 05:30:00+00","new_contest_questions":"5 approved of 5","new_contest_times":"2026-12-13 05:54:00+00 | 2026-12-13 06:00:00+00","db_now":"2026-12-13 05:52:01.792965+00"}]
```

전, 후 비교(`questions_hash` 17eb2742…, `source_hash` 157b0518…, 문항 5개, 승인 5개, 대회 시각 05:00~05:30)가 모두 같다. 막은 요청이 아무것도 바꾸지 못했다.

## 6. 한계

- 화면 쪽 시험은 입력 칸이 없다는 것을 센 것이다. 사람이 눌러 보는 시험은 아니다(누를 단추가 없음).
- 서버 동작을 다시 보낸 것은 Playwright 안의 `fetch`이다. 채점 프로그램이 보내는 요청과 같다고 증명하지는 못한다.
- 응시 목록(`leave-count`)의 표지 점검 결과는 `20261213-1503-testid-screens.md`에 있다.
