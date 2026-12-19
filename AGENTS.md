<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Maintaining features across sessions

On every feature, fix or policy change, use the [live QA tree](docs/feature-checks.md#live-qa-tree)
without waiting for a reminder. Inspect the affected paths and related roles.
Run `npm run qa:affected` for the task before handoff. Scope it with repeated
`--file` or `--feature` when there are unrelated edits. Review the generated
`qa-output/index.html` and the unmet device, staging, public web and Admin checks.
Use the documented recording commands for checks actually performed. Keep
new functions, dependencies, regressions and missing anchors current in the QA
catalog. Rerun `npm run check:features` after corrections. Report unresolved
checks and evidence for the actual build. Existing permission and release
rules apply. Never infer release readiness from the report alone.

Apply this to every Website feature, fix and policy change without waiting
for a reminder. For questions about existing behaviour, check the same
sources before answering.

- Follow [the change checks](docs/feature-checks.md) on every task. Run
  `npm run check:features` before handoff and `npm run check:features -- --staged`
  on the actual proposed commit. Verify the commit-msg hook after installation.
  Keep feature documentation and regression tests in the same commit as
  behaviour. Resolve scope errors with the documented links. State any
  behaviour-preserving exception and run the relevant tests separately.
- Read the relevant Website docs and `CLAUDE.md`. For shared PopOut behaviour,
  follow "Maintaining features across sessions" in `../app-v2/AGENTS.md`
  and start with `../app-v2/docs/features/README.md`. Check the actual code
  and tests. Keep user decisions, local implementation and verified releases
  distinct. Surface conflicts and preserve agreed behaviour.
- Trace affected roles and connected features through the public site, Admin,
  server and app as applicable. Update affected copy and translations. Keep
  decisions, exceptions and links in the owning document. Document new
  Website-only features in `docs/` and link them from `README.md`. For shared
  product rules, update the app feature document and its index as needed.
- For staff decisions, align Korean operating guidance, Admin controls and
  server outcomes. Verify generated content against its source. Add or
  update tests for changed behaviour and run relevant checks, including
  permission and failure cases. Report docs, tests run and remaining gaps.
- If the sibling checkout is unavailable, use local evidence, continue the
  independent work and state which cross-project checks remain unverified.

## PopOut Trust & Safety

Before answering questions or changing Admin or public copy about 신뢰도,
상대 평가, 약속 결과 or 옐로우카드, read the operator handbook in
`../app-v2/docs/features/trust-operations.md`. Check the relevant rules in
`trust-meter.md` and `trade-review.md` there against the current app, server
and Website implementation. Distinguish documented decisions, develop behaviour
and verified deployments. Flag discrepancies without silently changing policy.
Use 안전결제 for PopOut Pay.

`lib/trust-handbook.json` is generated. If the app checkout is unavailable,
use this snapshot and state what remains unverified. For policy changes,
update the source manual and affected tests, then follow the trust checks in
`../app-v2/docs/testing.md` to regenerate and compare the Admin copy.
