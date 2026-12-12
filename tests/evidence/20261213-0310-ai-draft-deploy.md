> 배포 앱(build-sha 83026db)에서 Playwright MCP로, 사용자가 로그인한 시험출제자A로 `[시험] AI 초안 확인`의 `ai-draft`를 한 번 누름. 설정된 모델 `nvidia/nemotron-3-ultra-550b-a55b:free`, AI 호출 시간 제한 50초, maxDuration 60초.
```
{"sha":"83026db","before":3,"after":6,"ms":26620,"result":"초안 3개를 만들었습니다.","focused":"ai-draft"}
```
(`before`와 `after`는 초안 카드 수. 앞서 로컬에서 만든 3개 위에 3개가 더해짐. 이번에는 성공해 포커스가 `question-body`로 가지 않음. 실패 경로는 로컬에서 확인함: `20261213-0304-ai-draft-local.md`.)

## 비밀 값 검색 (커밋 전, 출력이 없어야 함)
```
exit=1 (1이면 찾은 것이 없음)
```
