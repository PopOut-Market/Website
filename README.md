## Feature maintenance

- [공개 Website·판매자·문의 운영](docs/public-site-market-housing.md)
- [공유 링크와 앱 연결](docs/APP_LINKS.md)

- [운영 도구와 계정·콘텐츠 관리](docs/admin-operations.md)
- [신뢰도 사건의 안전결제와 보증금 확인](docs/trust-operations.md)
- [중고거래·Rentals 이의 처리](docs/listing-appeals.md)
- [회원 피드백](docs/feedback.md)
- [Change checks](docs/feature-checks.md)
- [지도 상점 대조와 운영 확인](docs/shop-guide.md)
- [운영 결정과 알림 확인](docs/notifications.md)
- [보상·초대와 상품권 운영](docs/rewards.md)
- [통합 검수 결과 읽기](docs/unified-review.md)
- [상점 등록과 소유권 승인·거절](docs/shop-ownership.md)
- [Community 신고 검토](docs/content-reports.md)
- [PopOut Rules 복원과 정책 검토](docs/rules.md)
- [서비스 소개·보증금 도움말 배포 확인](docs/help.md) · [보증금 안내 기준](docs/deposit-copy.md)
- [Public product claims](docs/public-copy.md)

### Trust operator writes

Run `node --test scripts/trust-*.test.mjs` for the operator routes and payment guards. The [operator guide](lib/trust-handbook.json) is generated from [the Korean source](https://github.com/PopOut-Market/app-v2/blob/develop/docs/features/trust-operations.md). Compare the displayed SHA-256 to the approved source using [the staged case procedure](https://github.com/PopOut-Market/app-v2/blob/develop/docs/testing/trust-operations.md).

Set NEXT_PUBLIC_TRUST_ENV to staging or production at build time. An omitted environment permits only staging. NEXT_PUBLIC_SUPABASE_URL must match that project and any EXPO_PUBLIC_SUPABASE_URL must agree. The route validates the bearer, checks reward_admins and a live, non-banned profile and passes the verified actor to the existing admin RPCs. Production requires a separately approved Website deployment. Run node --test scripts/trust-policy.test.mjs with mocked network calls before deployment.
