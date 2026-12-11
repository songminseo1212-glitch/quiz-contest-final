> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

사례 4 고친 뒤: 고치기 전 원문(20261212-0054-redact-quote-before.md)과 같은 명령을 다시 실행함.

```
2d6bded fix: 가리기 스크립트가 Authorization 헤더 값 뒤 따옴표를 지우지 않게 하고 따옴표 보존 시험 추가 (사례 4)
$ printf '%s\n' 'curl -H "Auth''orization: Bearer $TOKEN" "$URL"' | node tests/redact.mjs | od -c | head -3
0000000   c   u   r   l       -   H       "   A   u   t   h   o   r   i
0000020   z   a   t   i   o   n   :       B   e   a   r   e   r       [
0000040 352 260 200 353 246 274   ]   "       "   $   U   R   L   "  \n
$ printf '%s\n' 'curl -H "Auth''orization: Bearer $TOKEN" "$URL"' | node tests/redact.mjs | tr -cd '"' | wc -c   # 따옴표 개수(입력은 4개)
4
$ npx vitest run tests/redact.test.ts tests/evidence.test.ts --reporter=verbose

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ✓ tests/evidence.test.ts > evidence 20261211-1948-deploy-footer.md has nothing left to redact 3ms
 ✓ tests/evidence.test.ts > evidence 20261211-2358-redact-skip-before.md has nothing left to redact 1ms
 ✓ tests/evidence.test.ts > evidence 20261212-0000-redact-skip-after.md has nothing left to redact 0ms
 ✓ tests/evidence.test.ts > evidence 20261212-0012-default-privileges-probe.md has nothing left to redact 0ms
 ✓ tests/evidence.test.ts > evidence 20261212-0014-rls-before.md has nothing left to redact 0ms
 ✓ tests/evidence.test.ts > evidence 20261212-0018-rls.md has nothing left to redact 0ms
 ✓ tests/evidence.test.ts > evidence 20261212-0048-rest-direct.md has nothing left to redact 0ms
 ✓ tests/evidence.test.ts > evidence 20261212-0054-redact-quote-before.md has nothing left to redact 0ms
 ✓ tests/evidence.test.ts > evidence 20261212-0055-redact-quote-after.md has nothing left to redact 1ms
 ✓ tests/redact.test.ts > masks bearer token 2ms
 ✓ tests/redact.test.ts > masks json tokens 0ms
 ✓ tests/redact.test.ts > masks cookies 0ms
 ✓ tests/redact.test.ts > masks openrouter and secret keys 0ms
 ✓ tests/redact.test.ts > masks password fields 0ms
 ✓ tests/redact.test.ts > masks tokens in url fragments 0ms
 ✓ tests/redact.test.ts > masks bare jwt 0ms
 ✓ tests/redact.test.ts > masks auth cookie inside json headers 0ms
 ✓ tests/redact.test.ts > keeps publishable key and status lines 0ms
 ✓ tests/redact.test.ts > keeps closing double quote after bearer value 0ms
 ✓ tests/redact.test.ts > keeps closing single quote after bearer value 0ms
 ✓ tests/redact.test.ts > masking keeps every quote: -H "Authorization: Bearer [가림]" 0ms
 ✓ tests/redact.test.ts > masking keeps every quote: -H 'Authorization: Bearer [가림]' 0ms
 ✓ tests/redact.test.ts > masking keeps every quote: "cookie": "sb-abc-auth-token=[가림]" 0ms
 ✓ tests/redact.test.ts > masking keeps every quote: {"access_token":"[가림]","password":"[가림]"} 0ms
 ✓ tests/redact.test.ts > masking keeps every quote: "[가림]" '[가림]' 0ms
 ✓ tests/redact.test.ts > masking keeps every quote: "[가림]" 0ms

 Test Files  2 passed (2)
      Tests  26 passed (26)
   Start at  00:55:54
   Duration  295ms (import 47%, worker 19%, tests 17%, transform 17%, environment 1%)

exit=0
```
