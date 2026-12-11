> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

고치기 전 상태: 증거 파일에 가리기를 거치지 않은 줄이 있는지 확인함.

```
e605e5b docs: 증거 대장에 작업 1의 절차 F 사례와 계획과 다르게 한 것 추가
$ git status --porcelain
?? tests/evidence/20261211-2358-redact-skip-before.md
$ node tests/redact.mjs < tests/evidence/20261211-1948-deploy-footer.md | diff tests/evidence/20261211-1948-deploy-footer.md - | grep -E '^[0-9]'
25,28c25,28
$ node tests/redact.mjs < tests/evidence/20261211-1948-deploy-footer.md | diff tests/evidence/20261211-1948-deploy-footer.md - | grep -c '^<'
4
$ git log --format='%h %s' -S'[가림]' -- tests/evidence/20261211-1948-deploy-footer.md
22e7589 chore: 고치기 전 상태 기록 (작업 1 증거, 비밀 값 검색이 시험용 가짜 값 4줄에 걸림)
$ sed -n 20,30p tests/evidence/20261211-1948-deploy-footer.md | node tests/redact.mjs | cut -c1-110
커밋 전 비밀 값 검색(출력이 없어야 함):

```
$ git grep -nE 'eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\.|sk-or-[A-Za-z0-9]|sb_secret_[A-Za-z0-9]|(access|refres
docs/DESIGN.md:289:  - 커밋하기 전에 `tests/`와 `docs/EVIDENCE.md`에서 `eyJ`, `sk-or-`, `sb_secret_`,
docs/PLAN.md:162:  expect(redact('{"access_token":"[가림]","refresh_token":"[가림]"}'))
docs/PLAN.md:167:  expect(redact('k=[가림] s=[가림]')).toBe('k=[가림] s=[가림]'));
tests/redact.test.ts:8:  expect(redact('{"access_token":"[가림]","refresh_token":"[가림]"}'))
tests/redact.test.ts:13:  expect(redact('k=[가림] s=[가림]')).toBe('k=[가림] s=[가림]'));
(exit=0)
```
$ sed -n 51p tests/evidence/20261211-1948-deploy-footer.md | cut -c1-120
검색 패턴을 실제 키 모양으로 좁힌 뒤(PLAN 62, 609줄, TEST-PLAN 472줄). 가리기 스크립트가 명령
```

덧붙임: 위 `git log -S` 명령의 찾는 글자는 시험용 가짜 secret 키 값(`sb_secret_` 뒤에 숫자 3자)이며, 가리기 스크립트가 명령 속에서도 [가림]으로 바꿨다. 아래는 51줄 설명 글이 가려져 뜻을 잃었는지 본 것이다(줄 번호만 출력).

```
$ grep -n -o '스크립트가 명령 속 패턴 글자 `\[가림\]`를' tests/evidence/20261211-1948-deploy-footer.md | cut -d: -f1
51
```
