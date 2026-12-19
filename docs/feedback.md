# 회원 피드백 조회

[계정·콘텐츠 운영](admin-operations.md) · [앱 제출 규칙](https://github.com/PopOut-Market/app-v2/blob/develop/docs/features/feedback.md)

Dashboard → Feedback에서 활성 운영자만 조회한다. 신고 판정이나 회원에게 답장을 보내는 기능은 없다.

- Total Feedback은 전체 건수다. Today와 각 접수 시각은 UTC다. 멜버른 현지 날짜와 다를 수 있다. 호스트의 시간대와 무관하게 보고서와 같은 기준을 쓴다.
- 최근 200건을 본문 또는 닉네임으로 검색한다. 대소문자는 무시한다. 검색 결과가 없으면 조회 범위도 확인한다. 같은 접수 시각이면 피드백 ID 순으로 정렬한다.
- 계정이 영구 삭제됐거나 작성자를 확인할 수 없으면 Unknown으로 표시한다. 닉네임만으로 계정을 확정하지 않는다. 기기 정보 일부가 비어 있어도 정상 접수일 수 있다.
- 조회 오류와 0건을 구분한다. 본문, 식별자, 계정 번호와 인증 정보를 외부 티켓·화면 캡처·오류 로그로 옮기지 않는다. 재현에는 합성 문구만 쓴다.

`node --test scripts/feedback.test.mjs`는 실제 라우트에 모의 응답을 연결해 집계·조회 실패·작성자 표시를 검증한다. 실기기 연동은 앱 저장소의 [운영 검사](https://github.com/PopOut-Market/app-v2/blob/develop/docs/testing/admin-operations.md)를 따른다.
