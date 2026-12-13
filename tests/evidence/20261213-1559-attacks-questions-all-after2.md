git log -1 --oneline: 0918184 test: questions 시험의 시간 제한을 다른 DB 시험처럼 20초로(첫 시험 5초 초과 실패) | 배포 화면 build-sha: 6a71d42
배포판(6a71d42)과 HEAD 사이의 앱 코드 차이(tests, docs, *.md, .claude, report 제외): 있음:
db/migrations/007_approval_invisible_chars.sql

# 시험 실행 기록: questions-all-after2

- 실행 시각(KST): 2026-12-13 15:59:10
- 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임(긴 응답 본문은 줄인 곳에 「…(줄임, 전체 N자)」를 표시함).
- 판정은 이 파일에 적지 않는다. 요청과 응답만 남긴다.

```
$ npx vitest run tests/db/questions.test.ts

 RUN  v5.1.2 D:/2601947_송민서/quiz-final

 ✓ tests/db/questions.test.ts (62 tests) 12505ms
   ✓ save and approve (23)
     ✓ saved question starts as draft 842ms
     ✓ approving more than 20 is not blocked (F5-10) 1501ms
   ✓ source (4)
     ✓ source change after start is blocked 306ms
   ✓ who may write (5)
     ✓ other setter cannot touch questions or source 433ms
     ✓ player and norole cannot save, approve or delete 604ms
   ✓ who may read (2)
     ✓ player, other setter, norole and anon cannot read qz_questions or qz_sources 328ms

 Test Files  1 passed (1)
      Tests  62 passed (62)
   Start at  15:59:12
   Duration  12.92s (tests 99%, import 1%)


종료 코드: 0
```
