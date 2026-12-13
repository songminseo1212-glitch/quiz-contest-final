<!-- 2026-12-13 19:29 KST -->
# 작업 12 단계 6 시험 대회 2개 지우기(Supabase MCP, 사용자 요청)

git log -1 --oneline: 8215503 test: 허점 시험 단계 6 원문(사용자 실행, 첫 시도 포함), 고치기 전 상태

지운 대회 id: 016083ba-8d8d-462a-ac12-d3d602ae9041(첫 시도), 70f547ba-4fb8-49b4-a1a8-139505e20a4b

## 지우기 전

```
[{"contests_before":5,"targets":"016083ba-8d8d-462a-ac12-d3d602ae9041 [시험] 허점 단계6 <img src=x onerror=alert(1)> | 70f547ba-4fb8-49b4-a1a8-139505e20a4b [시험] 허점 단계6 <img src=x onerror=alert(1)>"}]
```

## 지우기(id 목록으로만)

```
[{"responses":10,"attempt_items":20,"attempts":4,"questions":12,"sources":2,"contests":2}]
```

## 지운 뒤

```
[{"contests_after":3,"remaining_titles":"[시험] 배포 기본 기능 확인, [시험] 지각 제출 확인, [시험] 종료 직전 응시","orphan_questions":0}]
```

5개에서 3개로 2개만 줄었고, 남은 3개는 작업 10 시험 대회다.
