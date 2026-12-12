> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> `005_attempts.sql`을 Supabase MCP `apply_migration`(이름 `qz_005_attempts`)으로 적용한 뒤의 결과. 첫 적용은 반환 열 `position`이 예약어라 구문 오류로 실패했고(아무것도 적용되지 않음), 파일에서 `"position"`으로 고쳐 커밋(e9ba539)한 뒤 파일 내용 그대로 적용함(`{"success":true}`).
> 첫 실행에서 2개가 실패했고(23개 통과), 둘 다 시험의 잘못이어서 시험을 고쳤다. 1) 같은 응시자의 다른 대회 응시 항목까지 세었음, 2) 제출 시각을 이 PC의 시계로 넣어 DB의 시작 시각보다 이를 수 있었음(오류 글은 확인하지 않았고 시계 차이는 추정임. 고친 시험은 DB의 시작 시각에서 재고 오류를 확인함).
```
e9ba539 fix: 005_attempts.sql의 반환 열 position을 따옴표로 감쌈(예약어라 적용이 구문 오류로 실패함, 작업 6)
$ npx vitest run
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 Test Files  12 passed (12)
      Tests  204 passed (204)
   Start at  02:11:59
   Duration  16.75s (tests 97%, import 2%)
$ npx tsc --noEmit
exit=0
$ npx eslint app components lib tests
exit=0
$ execute_sql: 새 함수 3개의 보안 정의, 설정, 권한(적용 뒤)
[{"proname":"qz_attempt_questions","security_definer":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"proname":"qz_contest_summary","security_definer":true,"acl":"{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}","anon_exec":true,"auth_exec":true},{"proname":"qz_start_attempt","security_definer":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true}]
(세 함수 모두 search_path 설정은 빈 문자열이다. 출력에서 config 열은 줄여 적음.)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
