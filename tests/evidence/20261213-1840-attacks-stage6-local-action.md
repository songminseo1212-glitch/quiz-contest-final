<!-- 2026-12-13 18:40 KST -->
# 단계 6 준비: 서버 동작 요청 형식 확인(로컬 개발 서버, 로그인 없음)

git log -1 --oneline: d89232a test: 작업 12 시험 대회 8개 지우기 기록(11개에서 3개)

목적: 배포판에서 loginWithGithub를 정상 Origin으로 불러도 500이 나와(15:18, 18:30 단계 0 파일의 0-13) 위조 Origin과 비교할 수 없었다. 요청 형식이 맞는지 로컬 개발 서버(npm run dev, 같은 코드)에서 확인했다.

요청: POST http://localhost:3000/login, 머리글 Next-Action(개발 JS에서 찾은 id 007c1dba80ec82c56d2171458262f22b8ee0c04690), Content-Type text/plain;charset=UTF-8, Accept text/x-component, 본문 `[]`

```
id 007c1dba80ec82c56d2171458262f22b8ee0c04690 chunks 16
정상 200 https://rcqtljhtlshcbffeziay.supabase.co/auth/v1/authorize?provider=github&redir
위조 500 undefined 0:{"a":"$@1","q":"","i":true,"b":"development"}
1:D"$2"
1:E{"digest":"3747280025","name":"Error","message":"Invalid Server Actions request.","stack":[],"env":"S
```

(「정상」은 Origin http://localhost:3000, 「위조」는 Origin https://evil.example.) 같은 형식으로 배포판에 정상 Origin을 보내면 여전히 500이었다(digest 1787474040, 위조 Origin은 1277800895로 다름). 배포판에서 정상 요청이 왜 500인지는 확인하지 못했다. Vercel 실행 기록을 보지 않았고, 브라우저에서 깃허브 로그인 단추를 눌러 실제 요청을 보려던 것은 자동 모드 권한 검사가 막아 하지 않았다. 단계 6b에서는 로그인한 응B의 startAttempt로 정상 Origin과 위조 Origin을 비교하고, 응시 행이 생기는지로 판정한다.
