# Community 신고 검토

[앱·서버 공통 운영 매뉴얼](https://github.com/PopOut-Market/app-v2/blob/develop/docs/testing/community.md)에서 제한, 복구와 이의 처리 기준을 확인한다.

Content reports에서 Community 대상의 **Reporter’s explanation**은 신고자가 작성한 추가 설명이다.
**Reported post**와 **Reported comment**는 신고 당시 작성자의 원문이다.
두 값이 있으면 각각 표시한다. 설명이 없는 과거 신고와 본문 없는 글에서는 있는 정보만 표시한다.
설명란이 보이지 않아도 신고자가 설명을 쓰지 않았다고 단정하지 않는다.

운영자 권한으로만 읽으며 신고자 식별자는 표시하지 않는다. 신고 사유와 설명을 원문의 일부로 해석하지 않는다.
검토할 증거가 부족할 때는 결정을 보류한다. 기각과 제한은 신고 ID로 처리하고 댓글 복원에는 대상 댓글 ID를 쓴다.
이미 처리됐거나 버전이 달라졌다면 새로고침한 뒤 다시 검토한다.

웹에서는 `node --test scripts/community-moderation.test.mjs`로 라우트와 표시를 검증한다.
앱 저장소에서 `npm run test:community:evidence`로 실제 스테이징 RPC의 두 필드와 접근 권한을 확인한다.

## 처리 실패

목록 조회와 결정 응답에는 DB 오류 원문을 표시하지 않는다. 403이면 운영 권한을 확인한다. 409이면 최신 신고와 처리 내역을 다시 확인한다. 성공 응답을 확인하기 전에 같은 결정을 반복하지 않는다.
