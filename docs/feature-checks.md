# Keeping features documented and tested

This applies to features, fixes and policy changes in both PopOut repositories.
The agent owns the following steps without a reminder. Work from current code,
the owning document, connected roles and existing tests. Treat dated audits as
discovery aids. The person requesting the change decides product trade-offs.

1. Identify the observable change and its failure cases. Look through the app,
   server, public site and Admin where relevant. Follow each repository's
   AGENTS.md. Update rules in one owning document. Link related flows there.
   For staff decisions, include evidence, choices, consequences, reversals
   and Korean operating guidance. Verify generated Admin content from its source.
2. Add or update a regression that exercises the affected path. Include failure,
   boundary and permission cases as appropriate. Run the tests. Check device
   coverage for OS interactions and multi-account journeys. Capture the evidence
   in the final report along with any checks that remain open.
3. Run `npm run check:features` in each changed repository. This reads the
   local change from HEAD through the working tree, including untracked files.
   Keep unrelated work separate. Check only your proposed commit with
   `npm run check:features -- --staged`. Both commands refresh ignored QA reports without running
   product tests or editing tracked files. No result here authorizes staging other work, release or push.

## What gets checked

- App areas include app routes, src, Supabase functions, migrations, shared
  code and web-viewer. Website areas include routes, components, lib, middleware
  and Supabase. Website `app/l/`, `lib/share-link/` and both public
  `.well-known` association files require share evidence. Seller and contact
  changes require public-site evidence. Public market and housing readers
  require their own matching tests. Scripts, infrastructure, assets and documentation-only edits
  generally need their own existing checks. Scopes come from feature directory,
  route or filename. Aliases in [the checker](../scripts/feature-check.py)
  cover names shared across layers. A new feature directory can use its own slug.
- For PostHog, the anonymous tracking guide and the development telemetry
  test are recognized alongside files named for PostHog. A Sentry-only test
  cannot cover the analytics client.
- For app routes to bond account setup and payment methods, and the shared
  filter and detail history hooks, `APP_EVIDENCE` names the matching guide and
  regression by exact path. Both must change and pass the usual evidence checks.
  Use a scoped `Feature-link` for a different relevant test, such as a Rentals
  detail regression. Generated database types still require evidence for the
  specific contract being changed. Never map the entire types file to one feature.
  For changes confined to the public RPCs `get_trade_review_state_v4` and
  `dispute_trade_v2`, the checker requires the trade review guide and each
  changed RPC's own query or submission test. Other schema edits, including
  mixed changes, require explicit evidence. For `FloatingDialogFrame`, update
  the component decisions and the shared frame test. A screen that happens
  to use the frame cannot cover the shared component by itself.
- In the app, update the appropriate file in docs/features and link new documents
  in the feature index at docs/features/README.md. Design contracts can use docs/design.
  In Website, update a local document under docs and link new ones from README.md.
  Link shared rules to their app source. The generated trust handbook is accepted
  as Website documentation. A matching document in a sibling checkout cannot
  satisfy a missing local change in CI.
- Tests include colocated .test files, Supabase SQL and Deno tests, integration
  tests, regression YAML and local test scripts. For example, an auth change can
  update docs/features/auth.md and src/features/auth/utils/phoneFormat.test.ts.
  An Admin feedback change can update docs/feedback.md and scripts/feedback.test.mjs.
  Keep product code, document and regression changes together in one commit.
  Deleted files, empty files, pure whitespace and unmodified renames do not count
  as new evidence. The check finds likely associations at area level. It cannot
  certify relevance, test quality, policy accuracy, execution or release status.

- Translations accompanying a feature use its evidence. Standalone i18n changes
  can use docs/i18n.md and tests under src/i18n. Purely editorial corrections
  can use a scoped explanation if they preserve meaning. An app.config.ts edit
  that only changes the marketing version stays under the release checks.
- For an exact single-parent revert keep Git's original “This reverts commit”
  line. The checker requires the ancestor and the exact reverse change to
  every file. Plain working-tree and staged checks cannot identify a revert.
  Verify its proposed message with the --message command below. For partial removals update the contract and test the remaining
  behaviour, including access to legacy data where needed.
- During a local merge the commit-msg check defers to CI. Review any manual
  resolutions and include their own evidence. Even accepting one side of a
  conflict can appear in the merge diff. When that preserves behaviour, use
  a scoped Feature-unchanged trailer on the merge. On an unpublished amend recheck
  the resulting commit range, since the local index shows only the latest edit.

## When names differ

When an area uses a differently named document or test, include a commit trailer
with the exact scope printed by the checker and both changed repository paths.
Both files must pass the evidence checks. Prefer an alias for a recurring match.

```text
Feature-link: location docs/features/auth.md supabase/tests/participation_verification.local.sql
```

For a purely internal change such as extracting a helper while preserving all
observable behaviour, use a scoped explanation instead of artificial edits.
Do not use this for new functionality, a behaviour change, a policy change or a
missing test. Review the explanation with the diff. Run appropriate existing tests.

```text
Feature-unchanged: auth Extracted the retry helper without changing attempts, timing or errors.
```

Place trailers at the end after a blank line. One per affected scope, no wildcard.
To check a proposed exception before committing, put the complete message in a
temporary file and run `npm run check:features -- --message /path/to/message`
against the index. Plain checks cannot see a future message. The commit-msg hook
reads the actual message and index. Check the same way in each affected repo.

## Installation and CI

Use Python 3.9+ and Git 2.36+. The app uses Husky via npm prepare. Check
.husky/\_/commit-msg and .husky/commit-msg. Website installs a local commit-msg
hook during npm prepare in a checkout. For a custom hooks path, integrate
`python3 scripts/feature-check.py --message "$1" || exit 1` into the existing
hook when authorized. Never overwrite a developer hook. CI runs independently.

CI checks each pushed or proposed commit after installation, including the
installation commit. A later unrelated edit cannot fill a previous gap.
A first push or scheduled run checks history since installation. Merge commits
check manual resolutions separately. Reproduce with
`npm run check:features -- --range BASE HEAD`. CI must fetch full history.
Never rewrite a published commit. To fix a published omission, add a follow-up
commit containing the missing matching evidence with a `Feature-repair: FULL_SHA`
trailer naming its ancestor. CI rechecks that ancestor using only its own files
and evidence changed by the named repair. Recheck the full range locally.
Index links are verified at the range tip so a later correction can fix them.

Run `npm run test:features` for the disposable Git fixtures. Keep the checker,
its tests and this guide identical in app-v2 and Website. Each checkout
contains a standalone copy so builds require no private sibling access.

Within `src/features/community/`, map, landmark, neighborhood and community-place
files belong to `map`. Shop, shops and shopfront files belong to `shops`, including
shop-specific map files. The same rule applies to tests. A Community comment
test cannot cover a Map change. See app-v2’s `docs/testing/map.md` for the scenarios.

Registration and management under `app/shops/` and `src/features/shops/`, the
Admin shop-requests route and components, shop-review and shop-application files
use `shop-ownership`. Update the ownership manual and regression tests in each
affected repository. Directory search evidence alone cannot cover a decision.
See app-v2’s `docs/testing/shops.md` for the scenarios.

Notification opt-in, the chat registration hook, notification-push and shared
provider modules all belong to `notifications`. Changes to unrelated chat tests
cannot cover them. See app-v2’s `docs/testing/notifications.md` for execution
boundaries between automated checks, staging and private device delivery.

## Live QA tree

Open `qa-output/index.html` after `npm run check:features`. Each checkout keeps
its own ignored report and local observations. Worktree reports read both
`app-v2` and `Website` when present side by side. Refresh from the checkout
you are reading. Index and CI reports use only that repository and never load
local results. They are under `qa-output/staged` and `qa-output/ci`. CI retains
the HTML and JSON as a feature-impact artifact. No phone or network credentials
are needed to generate them. The commit hook checks the proposed snapshot.
CI also checks commit evidence using the existing rules above.

### Keep the inventory current

- The first 196 IDs come from the December 19, 2026 feature survey. The app
  owns the full tree. Website carries its connected rows. The last column of
  `qa/features.tsv` records historical observations only, including partial
  runs. App-only `qa/history.json` preserves dated scope and exceptions.
  A dash means empty. Never backfill it for new work.
- New feature directories, functions, routes and owning documents get
  provisional rows from their slug. An unimplemented guide stays a candidate.
  Matching module files and colocated tests are detected automatically.
  When the regression lives outside the new module (such as SQL or a device
  flow), promote the feature and bind that test explicitly as described below.
  A similar filename in an unrelated module never establishes coverage.
  A changed new feature module needs a guide and test. Register an existing
  function's new implementation explicitly when its guide has a different name.
- Review the suggested group and evidence. For a permanent capability (including
  a new behaviour inside an existing file), use a stable `NN.slug` ID in
  `qa/features.tsv`. Set actual channels from iphone, galaxy, staging, admin,
  web. Bind the exact paths to IDs in `qa/paths.tsv` using code, docs, tests,
  device, staging or admin. Use reference only for non-owning material. For a
  new module promoted to explicit IDs include its directory in the app's
  `qa/modules.txt`. Keep shared IDs and `qa/areas.json` consistent in both
  repositories. A deleted or renamed anchor fails the check until reconciled.
- Review changed files that only matched by area. They select checks but
  provide no automatic claim of coverage. Unmapped deletions broaden the plan.
  Update direct dependencies in the third column of `qa/areas.json`. An area
  number selects the whole area. A full ID selects one flow. Edges are one hop
  to avoid recursive cycles. Documentation-only changes stay local. Tests,
  permissions and an operator's decisions still need an implementation review.

### Execute and interpret

- `npm run qa:report` previews the selection without running tests. The default
  change is HEAD through current files, including untracked files. Use
  `-- --since <base>` for earlier committed work in this checkout or
  `-- --file src/features/chat/components/ChatBubble.tsx` for a focused preview.
  Focused results go to `qa-output/focus`.
- `npm run qa:affected` runs the selected offline Jest and Website Node files
  from the local checkouts. Use repeated `--file` or `--feature` to isolate
  the task. Example from app-v2, `npm run qa:affected -- --feature 13.08`.
  Inspect additional selected tests in report.json and the owning guide for
  SQL, device, live, browser and non-Jest checks. Website download preview
  needs a running local site and `node --test scripts/download-preview.test.mjs`
  with DOWNLOAD_TEST_BASE_URL pointing to that site. Website download preview
  needs a running local site and `node --test scripts/download-preview.test.mjs`
  with DOWNLOAD_TEST_BASE_URL pointing to that site. A missing runner or skipped
  case leaves an incomplete result. Run full CI separately.
- For a permitted live check use the app command shown on the row, such as
  `npm run qa:verify -- test:payments:staging`. This actually runs the existing
  command. It records only related suite observations. Paired runs can split
  roles. Only a full two-platform push check credits both phones directly.
  Shared launchers with ambiguous modes, filtered runs, browser checks and
  individual scenarios require explicit recording after verification.
- Example after observing an actual check,
  `npm run qa:record -- --feature 13.08 --channel iphone --case translate --build 163 --result ok`.
  Use a non-sensitive case slug and installed build number or deployment SHA,
  and one of ok, failed, blocked. Record each tested platform separately.
  Never supply a phone number, user ID, token or screenshot. Use the same
  case slug when retesting. A standalone test command outside these wrappers
  does not write QA observations.
- Only the latest result per feature, check and channel counts. Related
  source, test and upstream changes expire the result, even after commit.
  The comparison uses local file contents. An unchanged checkout cannot
  detect a different installed binary, server state or a deployment.
  Each newly recorded phone build expires older observations for that
  platform. A new run without a known build cannot clear a known mismatch. Compare
  the recorded build and date with the candidate. Missing siblings, missing
  run history, a different machine or a cleared output directory require new
  evidence. Historical observations never certify current coverage. Use the
  release checklist and Full CI on the release commit before shipping.

Run `npm run test:qa` for the isolated workflow regressions. Keep the shared
scripts and HTML under `scripts/qa` identical across the two checkouts.
