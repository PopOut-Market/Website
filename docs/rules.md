# PopOut Rules 운영 기준

앱의 지원 화면에서 열리는 기존 주소 `https://popoutmarket.com.au/en/rules`는 www의 영어 규칙 페이지까지 도달해야 한다. 언어 변경 시 Website에서 같은 경로의 현지화된 페이지를 읽을 수 있다. 앱의 이전 내부 화면이나 번들 데이터는 복구하지 않는다.

## 문구 관리

[앱에서 확정한 3절](https://github.com/PopOut-Market/app-v2/blob/develop/docs/features/market-rules.md#3-the-rules-themselves)을 기준으로 [내부 화면 제거 직전의 번역](https://github.com/PopOut-Market/app-v2/tree/9a4e16f39eff88cdce8f4bd98112800f5b15560b/src/features/market-rules/content)을 [웹 규칙 원문](../lib/rules.ts)에 옮겼다. 원문 최종 변경일은 2026-12-20다. 페이지 제목은 앱의 각 언어별 지원 메뉴 명칭을 사용한다. 거래와 커뮤니티 각각 여섯 절, 신고 절차와 영문 우선 안내를 유지한다.

정책을 바꾸면 앱의 확정 문서, 웹의 여덟 언어 본문과 [본문 수정일](../lib/content-dates.ts)을 함께 검토한다. 언어별 구조 검사는 의미 검수나 법률 검토를 대신할 수 없다. [공개 검증](help.md)과 `node --test scripts/rules.test.mjs`를 실행하고 각 언어의 제목, 섹션과 마지막 안내까지 확인한다.

## 공개 문구와 심사 기준

- 3A.4의 식물과 씨앗은 거래 장소와 도착지의 이동 제한을 함께 살핀다. [호주 농업부의 지역 간 이동 안내](https://www.agriculture.gov.au/biosecurity-trade/policy/biosecurity-matters/domestic-travel)를 참고한다. 3A.5에서 myki는 빅토리아주의 교통카드라는 점을 명시했다. 기존 금지 대상을 임의로 다른 교통카드까지 넓히지 않는다.
- 3B.4와 3B.5는 원문과 맥락을 확인한 뒤 가능한 제한을 설명한다. 최초 신고가 곧 삭제로 이어지거나 반복할 때마다 게시 정지 기간이 자동으로 늘어난다고 안내하지 않는다. 중대한 위해가 있는 글은 사전 경고 없이 숨길 수 있다.
- 커뮤니티 게시글의 작성자는 해당 글에서 제한 한 건당 한 번 이의를 제기한다. 인용하면 복구되고 기각하면 제한이 유지된다. 댓글과 계정 전체에 같은 이의 절차를 약속하지 않는다. [콘텐츠 심사](admin-operations.md)와 [거래 분쟁](trust-operations.md)을 구분한다.
- 3A.6의 회원 간 상품권 코드 거래 제한과 자체 보상 상품권 예외를 유지한다. 문구 수정은 제재, 신뢰도, 보증금이나 보상 계산을 변경하지 않는다.
