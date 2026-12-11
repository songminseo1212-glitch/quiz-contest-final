> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

작업 3 6단계: 사용자가 node scripts/seed-accounts.mjs를 실행한 뒤(사용자 보고), Supabase MCP로 채점용 계정 5개의 확인 여부, 표시 이름, 역할을 조회함. 비밀번호는 조회하지 않음.

```
5f00388 docs: 작업 3 배포 앱 확인 증거 (로그인 표지, 깃허브 단추의 돌아올 주소)
--- Supabase MCP execute_sql
select u.email, u.email_confirmed_at is not null as email_confirmed, p.display_name, p.role from auth.users u left join public.qz_profiles p on p.user_id = u.id where u.email like 'haewoong150+%@gmail.com' order by u.email;
응답:
[{"email":"haewoong150+player1@gmail.com","email_confirmed":true,"display_name":"응시자1","role":"player"},{"email":"haewoong150+player2@gmail.com","email_confirmed":true,"display_name":"응시자2","role":"player"},{"email":"haewoong150+player3@gmail.com","email_confirmed":true,"display_name":"응시자3","role":"player"},{"email":"haewoong150+setter1@gmail.com","email_confirmed":true,"display_name":"출제자1","role":"setter"},{"email":"haewoong150+setter2@gmail.com","email_confirmed":true,"display_name":"출제자2","role":"setter"}]
```
