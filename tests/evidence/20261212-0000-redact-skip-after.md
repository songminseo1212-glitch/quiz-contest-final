> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

고친 뒤: 증거 파일을 가리기 스크립트로 다시 저장하고 확인함. 명령 속 OpenRouter 키 모양 패턴 글자는 가리기 스크립트가 [가림]으로 바꾸므로, 실제 패턴은 PLAN.md 62줄을 본다.

```
aca0e3e chore: 고치기 전 상태 기록 (증거 파일 25~28줄이 가리기 스크립트를 거치지 않음, 사례 2)
(작업 트리: 증거 파일 고침과 tests/evidence.test.ts를 커밋하기 전)
$ node tests/redact.mjs < tests/evidence/20261211-1948-deploy-footer.md | diff tests/evidence/20261211-1948-deploy-footer.md - ; echo "exit=$?"
exit=0
$ npx vitest run
 Test Files  3 passed (3)
      Tests  14 passed (14)
$ git grep -nE 'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.|[가림][0-9a-f]{16,}|sb_secret_[A-Za-z0-9_-]{16,}|(access|refresh)_token"\s*:\s*"[A-Za-z0-9._-]{8,}' -- tests docs
(exit=1, 1은 찾은 것이 없다는 뜻)
```
