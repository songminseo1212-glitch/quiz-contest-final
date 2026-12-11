> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.

사례 4 고치기 전: 가리기 스크립트가 Authorization 헤더 값 뒤의 닫는 따옴표까지 가림. 입력은 printf로 주고, 출력은 아래 덩어리 그대로임. 이 파일 자체는 가리기를 거치므로 입력 글을 그대로 적지 않고 od로 바이트를 보임.

```
cececaf docs: 증거 대장에 3.3절 4번 필수 화면 칸을 만들고 작업 2 캡처를 연결, 사례 2의 가.를 커밋 22e7589로 적음
$ printf '%s\n' 'curl -H "Auth''orization: Bearer $TOKEN" "$URL"' | od -c | head -3
0000000   c   u   r   l       -   H       "   A   u   t   h   o   r   i
0000020   z   a   t   i   o   n   :       B   e   a   r   e   r       $
0000040   T   O   K   E   N   "       "   $   U   R   L   "  \n
$ printf '%s\n' 'curl -H "Auth''orization: Bearer $TOKEN" "$URL"' | node tests/redact.mjs | od -c | head -3
0000000   c   u   r   l       -   H       "   A   u   t   h   o   r   i
0000020   z   a   t   i   o   n   :       B   e   a   r   e   r       [
0000040 352 260 200 353 246 274   ]       "   $   U   R   L   "  \n
$ printf '%s\n' 'curl -H "Auth''orization: Bearer $TOKEN" "$URL"' | node tests/redact.mjs | tr -cd '"' | wc -c   # 따옴표 개수(입력은 4개)
3
```
