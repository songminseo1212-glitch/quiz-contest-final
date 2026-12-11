<!-- 2026-12-11 19:47 KST -->

# 증거 대장

보고서 3.3절 5번에 쓸 증거를 단계마다 한 줄씩 쌓는다. 원문은 `tests/evidence/`, 캡처는 `tests/evidence/captures/`에 둔다. 실제로 일어난 일만 적는다.

| 날짜와 시각(KST) | 커밋 | 세션 이름 | 원문 파일 | 캡처 파일 | 확인한 것 |
|---|---|---|---|---|---|
| 2026-12-11 19:48 | 9a60c41 | 구현 시작 - 작업 0 준비 | `tests/evidence/20261211-1948-deploy-footer.md` | `20261211-1948-deploy-footer.png` | 작업 1: sha, redact 단위 시험 11개 통과. 배포 앱 첫 화면(로그아웃)의 build-sha가 커밋 앞 7자리와 같고 submitter가 「1947 송민서」 |

## 계획과 다르게 한 것

| 날짜 | 무엇 | 계획 | 실제 | 까닭 |
|---|---|---|---|---|
| 2026-12-11 | Vercel의 `OPENROUTER_API_KEY` 적용 환경 | PLAN 작업 0: Production, Preview, Development | Sensitive로 Production, Preview만 | Sensitive 변수는 Development를 고를 수 없음. 로컬은 `.env.local`을 씀 |
