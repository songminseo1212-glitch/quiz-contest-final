> 비밀 값은 [가림]으로 바꿈. 그 밖의 출력은 원문 그대로임.
> 사용자가 로컬 개발 서버(http://localhost:3000)에서 qz-test-norole@example.test로 로그인하고 비밀번호를 직접 입력함. 클로드는 역할을 고르지 않았고 사용자도 고르지 않았다고 알림.
> 아래는 그 화면(/onboarding)을 Browser 도구 read_page로 읽은 원문과, 같은 화면에서 javascript_tool로 읽은 값이다.
```
cb35b99 feat: 첫 화면의 대회 목록과 출제자 개최 칸, createContest/updateContest Server Action (작업 4)
$ read_page (tabId seed, http://localhost:3000/onboarding)
banner [ref_1]
 link "퀴즈 대회 첫 화면" [ref_2] href="/"
 generic "역할을 고르기 전" [ref_20]
 form [ref_21]
  button "로그아웃" [ref_22] type="submit"
main [ref_3]
 region [ref_23]
  heading "역할 고르기" [ref_24]
  generic "출제자는 대회를 열고 문항을 넣습니다. 응시자는 대회에 응시합니다." [ref_25]
  form [ref_26]
   label "표시 이름(1~30자, @는 쓸 수 없음)" [ref_27]
    textbox [ref_28]
   label "출제자" [ref_29]
    radio "setter" [ref_30] type="radio"
   label "응시자" [ref_31]
    radio "player" [ref_32] type="radio"
   generic "한 번 고르면 바꿀 수 없습니다." [ref_33]
   button "역할 정하기" [ref_34] type="submit"
   status [ref_35]
contentinfo [ref_15]
 generic "local" [ref_16]
 generic ", 제출자" [ref_17]
 generic "1947 송민서" [ref_18]
$ javascript_tool: 라디오 선택 여부, 표시 이름 칸 값, data-testid 목록, result 글
{"radios":[{"v":"setter","checked":false},{"v":"player","checked":false}],"name":"","testids":["logout","result","build-sha","submitter"],"resultText":""}
```
