# 중고거래·Rentals 이의 처리

[운영 도구](admin-operations.md)의 Content → Appeals에서 글 종류를 먼저 구분한다. 중고거래와 Rooms의 신청 번호가 같아도 서로 다른 사건이다.

- 먼저 글 번호와 제한 사유, 작성자의 소명, 신고 증거를 대조한다. 기존 제한 당시의 내부 메모는 운영자만 참고한다. 중고거래 이의 거절 화면의 메모는 서버에 저장되지 않아 입력란을 제거했다. 거절 메모를 새로 보관하지 않는다.
- 승인은 글을 복원한다. 거절은 제한을 유지하며 같은 제한에 다시 이의를 제기할 수 없다. 거절 확인 단계에서 취소하면 결정을 보내지 않는다.
- 이미 처리된 건은 목록에서 빠진다. 중고거래 글이 삭제되거나 심사 중 제한 사유가 교체되면 이전 신청은 무효가 된다. 이전 창에서 승인해도 복구되거나 회원에게 다시 통보되지 않는다.
- 결과를 확인할 수 없다는 안내가 뜨면 목록을 새로 고치고 해당 글의 현재 상태와 신청 번호를 대조한다. 승인·거절이나 회원 알림이 완료됐다고 안내하지 않는다.

## 검증

로컬 Chrome에서 `NODE_PATH="$qa_dir/node_modules" node --test scripts/listing-appeals.browser.test.mjs`로 심사 카드를 확인한다. 임시 폴더에 `playwright-core@1.66.0`과 `esbuild@0.28.1`이 필요하다. 브라우저의 외부 요청은 차단하며 응답은 가상 자료다. 실제 DB 권한과 결정 결과는 앱 저장소의 `supabase/tests/listing_appeal.staging.sql`, `supabase/tests/housing_admin.staging.sql`에서 확인한다.
