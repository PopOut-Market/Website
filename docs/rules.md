# PopOut Rules 운영 기준

앱의 지원 화면에서 열리는 기존 주소 `https://popoutmarket.com.au/en/rules`는 www의 영어 규칙 페이지까지 도달해야 한다. 언어 변경 시 Website에서 같은 경로의 현지화된 페이지를 읽을 수 있다. 앱의 이전 내부 화면이나 번들 데이터는 복구하지 않는다.

## 문구 관리

[앱에서 확정한 3절](https://github.com/PopOut-Market/app-v2/blob/develop/docs/features/market-rules.md#3-the-rules-themselves)을 기준으로 [내부 화면 제거 직전의 번역](https://github.com/PopOut-Market/app-v2/tree/9a4e16f39eff88cdce8f4bd98112800f5b15560b/src/features/market-rules/content)을 [웹 규칙 원문](../lib/rules.ts)에 옮겼다. 원문 최종 변경일은 2026-09-14다. 페이지 제목은 앱의 각 언어별 지원 메뉴 명칭을 사용한다. 거래와 커뮤니티 각각 여섯 절, 신고 절차와 영문 우선 안내를 유지한다.

정책을 바꾸면 앱의 확정 문서, 웹의 여덟 언어 본문과 [본문 수정일](../lib/content-dates.ts)을 함께 검토한다. 언어별 구조 검사는 의미 검수나 법률 검토를 대신할 수 없다. [공개 검증](help.md)과 `node --test scripts/rules.test.mjs`를 실행하고 각 언어의 제목, 섹션과 마지막 안내까지 확인한다.

## 공개 전 운영진 검토 사항

- 거래 규칙 3A.4와 3A.5에 빅토리아주 식물 이동 제한과 Myki 예시가 있다. 다른 서비스 지역에 대한 문구가 필요한지 확인한다.
- 3B.4와 3B.5의 원문 심사, 최초 삭제, 반복 시 게시 제한과 이의 제기 안내를 현재 콘텐츠 심사 절차와 대조한다. 거래 신뢰도 판정이나 보증금 청구 기준과 구분한다.
- 3A.6의 회원 간 상품권 코드 거래 제한과 자체 보상 상품권 예외를 유지한다. 문구 검토 중에도 운영 로직을 바꾸지 않는다.
