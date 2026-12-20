# Public product claims

The Why PopOut explanation across all supported locales must describe the same
starting score as the no-history example in the [Admin handbook](../lib/trust-handbook.json).
For policy changes, follow [the shared maintenance workflow](../AGENTS.md#maintaining-features-across-sessions).
Check the conditions and limitations in the translated text against the actual
policy. The automated comparison only checks the first number in the trust paragraph.

Keep one static entry per page for `/why-popout`, `/help/no-show-bond` and `/rules` in
[content dates](../lib/content-dates.ts). Update each date only on a substantive
edit to that page. A deployment alone does not change that date.
Check [the localized links and production deployment](help.md) separately.
Run `node --test scripts/public-copy.test.mjs` for both contracts and
`npm run check:claims` for the wider multilingual checks.

The [Rules guide](rules.md) covers the wording shared with the app. After a
substantive edit, compare the visible update date in all eight languages
with the static date. The public copy test checks the sitemap against the same
date helper for all 24 localized guidance pages. Check the deployed pages again
after publication because a local pass cannot detect a stale deployment.
