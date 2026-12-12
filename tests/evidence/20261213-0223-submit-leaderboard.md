> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> `006_reads.sql`을 커밋(71768df)한 뒤 Supabase MCP `apply_migration`(이름 `qz_006_reads`)으로 파일 내용 그대로 적용함(`{"success":true}`). 시험은 구현 전 32개 모두 실패(`20261213-0221-submit-leaderboard-before.md`), 구현 뒤 첫 실행에서 32개 모두 통과함.
```
71768df feat: 제출, 화면 이탈, 내 답안, 순위표, 응시 목록 함수 정의(006_reads.sql, 아직 적용 전, 작업 7)
$ npx vitest run
 RUN  v5.1.2 D:/2601947_송민서/quiz-final
 Test Files  14 passed (14)
      Tests  239 passed (239)
   Start at  02:23:24
   Duration  17.63s (tests 98%, import 2%)
$ npx tsc --noEmit
exit=0
$ npx eslint app components lib tests
exit=0
$ execute_sql: 새 함수 5개의 보안 정의, 설정, 권한(적용 뒤)
[{"proname":"qz_attempt_list","security_definer":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"proname":"qz_leaderboard","security_definer":true,"acl":"{postgres=X/postgres,anon=X/postgres,authenticated=X/postgres}","anon_exec":true,"auth_exec":true},{"proname":"qz_my_result","security_definer":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"proname":"qz_record_leave","security_definer":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true},{"proname":"qz_submit","security_definer":true,"acl":"{postgres=X/postgres,authenticated=X/postgres}","anon_exec":false,"auth_exec":true}]
(다섯 함수 모두 search_path 설정은 빈 문자열이다. 출력에서 config 열은 줄여 적음.)
```

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
$ git grep -nE <PLAN 절차 E 4번 패턴> -- tests docs
exit=1 (1이면 찾은 것이 없음)
```
