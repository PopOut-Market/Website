"""Exercise the actual CLI against disposable repositories, even inside a Git hook."""
from pathlib import Path
import os
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).with_name('feature-check.py').resolve()
ENV = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
DOC = 'docs/features/auth.md'
SRC = 'src/features/auth/verify.ts'
TEST = 'src/features/auth/verify.test.ts'
INDEX = 'docs/features/README.md'


class Checks(unittest.TestCase):
    def put(self, path, content):
        file = self.root / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(content)

    def git(self, *args):
        return subprocess.check_output(['git', *args], cwd=self.root, env=ENV, text=True, stderr=subprocess.PIPE).strip()

    def commit(self, message='fixture'):
        self.git('add', '.')
        self.git('-c', 'user.email=test@example.invalid', '-c', 'user.name=Fixture',
                 'commit', '-qm', message)
        return self.git('rev-parse', 'HEAD')

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.git('init', '-q')
        self.git('config', 'core.hooksPath', '.hooks')
        self.put(INDEX, '[Auth](auth.md)\n')
        self.put(DOC, 'Current sign in behaviour.')
        self.put(SRC, 'export const retries = 2;')
        self.put(TEST, 'test("retry limit", () => expect(2).toBe(2))')
        self.legacy = self.commit()
        self.put('scripts/feature-check.py', SCRIPT.read_text())
        self.start = self.commit()

    def check(self, *args, error=None):
        proc = subprocess.run([sys.executable, str(SCRIPT), *args], cwd=self.root, env=ENV,
                              text=True, capture_output=True)
        log = proc.stdout + proc.stderr
        if error:
            self.assertNotEqual(proc.returncode, 0, log)
            self.assertIn(error, log)
        else:
            self.assertEqual(proc.returncode, 0, log)
        return log

    def edit(self):
        self.put(SRC, 'export const retries = 3;')

    def test_staged_isolation_and_untracked(self):
        self.edit()
        self.git('add', SRC)
        self.put(DOC, 'Three attempts.')
        self.put('src/features/auth/attempts.test.ts', 'test("three", () => expect(retries).toBe(3))')
        self.check()
        self.check('--staged', error='MISSING DOC')
        self.git('add', DOC)
        self.check('--staged', error='MISSING TEST')
        self.git('add', '.')
        self.put(DOC, '')
        self.check('--staged')
        self.check(error='MISSING DOC')

    def test_deletion_rename_and_whitespace_are_not_test_evidence(self):
        self.edit()
        self.put(DOC, 'Three attempts.')
        self.put(TEST, '\n  ' + (self.root / TEST).read_text())
        self.check(error='MISSING TEST')
        (self.root / TEST).unlink()
        self.check(error='MISSING TEST')
        self.put('src/features/auth/new.test.ts', self.git('show', 'HEAD:' + TEST))
        self.check(error='MISSING TEST')

    def test_new_feature_and_index(self):
        self.put('src/features/pickup/useCode.ts', 'export const code = true;')
        self.check(error='pickup')
        self.put('docs/features/pickup.md', 'Requires a valid pickup code.')
        self.put('src/features/pickup/code.test.ts', 'test("requires code", () => expect(code).toBe(true))')
        self.check(error='add a Markdown link')
        self.put(INDEX, '[Pickup](pickup.md)\n[Auth](auth.md)\n')
        self.check()
        (self.root / DOC).unlink()
        self.check(error='broken link')

    def test_cross_area_needs_separate_evidence(self):
        self.edit()
        self.put('src/features/chat/new.ts', 'export const limit = 5;')
        self.put(DOC, 'Three attempts.')
        self.put(TEST, 'expect(retries).toBe(3)')
        self.check(error='chat: src/')
        self.put('src/features/auth/chat.test.ts', 'expect(limit).toBe(5)')
        self.check(error='MISSING TEST')

    def test_sql_edge_route_and_deletion(self):
        for path in ['supabase/migrations/20261217_unknown.sql', 'supabase/functions/auth/index.ts',
                     'app/auth/index.tsx', 'src/shared/permissions.ts', 'src/i18n/locales/en.ts']:
            self.put(path, 'changed')
            self.check(error=path)
            (self.root / path).unlink()
        (self.root / SRC).unlink()
        self.check(error=SRC)

    def test_explicit_links_and_unchanged_trailers(self):
        self.edit()
        self.put('supabase/tests/gate.sql', 'select 1;')
        self.put(DOC, 'Three attempts.')
        self.git('add', '.')
        self.put('message', 'Fix\n\nFeature-link: auth docs/features/auth.md supabase/tests/missing.sql\n')
        self.check('--message', 'message', error='needs a changed document')
        self.put('message', 'Fix\n\nFeature-link: auth docs/features/auth.md supabase/tests/gate.sql\n')
        self.check('--message', 'message')
        self.put('message', 'Refactor\n\nFeature-unchanged: auth Same retry policy, helper extracted verbatim.\n')
        self.check('--message', 'message')
        self.put('message', 'Refactor\n\nFeature-unchanged: auth skip\n')
        self.check('--message', 'message', error='explain')
        self.put('message', 'Refactor\n\nFeature-unchanged: * All behaviour remains the same.\n')
        self.check('--message', 'message', error='unknown')

    def test_per_commit_no_borrowing_and_first_push(self):
        self.check('--range', self.legacy, self.start)
        self.edit()
        bad = self.commit()
        self.put(DOC, 'Three attempts.')
        self.put(TEST, 'expect(retries).toBe(3)')
        head = self.commit()
        for base in [self.start, '0' * 40]:
            self.assertIn(bad[:10], self.check('--range', base, head, error='MISSING DOC'))
        self.put(DOC, 'Three attempts per session.')
        self.put(TEST, 'expect(session.retries).toBe(3)')
        fixed = self.commit('Restore missing coverage\n\nFeature-repair: ' + bad)
        self.check('--range', self.start, fixed)

    def test_real_commit_msg_hook(self):
        hook = self.root / '.hooks/commit-msg'
        self.put('.hooks/commit-msg', '#!/bin/sh\npython3 scripts/feature-check.py --message "$1"\n')
        hook.chmod(0o755)
        self.edit()
        with self.assertRaises(subprocess.CalledProcessError):
            self.commit()
        head = self.commit('Extract helper\n\nFeature-unchanged: auth Render and retry rules are preserved.')
        self.check('--range', self.start, head)

    def test_guest_viewer_requires_its_own_evidence(self):
        self.put('web-viewer/data.mjs', 'readGuest()')
        self.put('docs/features/guest-viewer.md', 'Guests can read public posts only.')
        self.put(INDEX, '[Auth](auth.md) [Guest](guest-viewer.md)')
        self.put('src/features/listing-share/link.test.ts', 'expect(id).toBe(1)')
        self.check(error='MISSING TEST')
        self.put('web-viewer/data.test.mjs', 'assert.equal(target, null)')
        self.check()

    def test_website_share_and_seller_checks_are_separate(self):
        self.put('scripts/check-claims.mjs', 'fixture')
        self.put('public/.well-known/apple-app-site-association', '{}')
        self.check(error='share: public/.well-known')
        self.put('app/l/[token]/photo/route.ts', 'load()')
        self.put('lib/share-link/preview.ts', 'parse()')
        self.put('docs/APP_LINKS.md', 'Only share links open the app.')
        self.put('scripts/share-link.test.mjs', 'assert.equal(status, 404)')
        self.check()
        self.put('app/api/contact/route.ts', 'validate()')
        self.put('lib/supabase/public-seller.ts', 'project()')
        self.check(error='public-site')
        self.put('docs/public-site.md', 'Seller details are public and bounded.')
        self.put('README.md', '[Public](docs/public-site.md)')
        self.put('scripts/public-site.test.mjs', 'assert.equal(status, 400)')
        self.check()

    def test_sentry_requires_error_recovery_evidence(self):
        self.put('src/lib/sentry.ts', 'scrubber')
        self.put('docs/features/error-recovery.md', 'Redact credentials')
        self.put(INDEX, '[Auth](auth.md) [Error recovery](error-recovery.md)')
        self.check(error='MISSING TEST')
        self.put('src/lib/sentry.test.tsx', 'expect(event.request).not.toHaveProperty("headers")')
        self.check()

    def test_admin_history_and_content_need_separate_evidence(self):
        self.put('scripts/check-claims.mjs', 'fixture')
        self.put('app/api/admin/reward-history/route.ts', 'read history')
        self.put('app/api/admin/content-reports/route.ts', 'read reports')
        self.put('README.md', '[Rewards](docs/rewards.md) [Reports](docs/content-reports.md)')
        self.put('docs/rewards.md', 'Check the ledger')
        self.put('scripts/rewards.test.mjs', 'assert.equal(status, 500)')
        self.check(error='content: app/api/admin/content-reports')
        self.put('docs/content-reports.md', 'Review current evidence')
        self.put('scripts/community-moderation.test.mjs', 'assert.equal(status, 409)')
        self.check()

    def test_admin_operations_do_not_cover_private_feedback(self):
        self.put('scripts/check-claims.mjs', 'fixture')
        self.put('lib/supabase/admin-server-auth.ts', 'guard')
        self.put('app/api/admin/report/route.ts', 'calendar')
        self.check(error='admin-operations')
        self.put('docs/admin-operations.md', 'Session and date boundaries')
        self.put('README.md', '[Operations](docs/admin-operations.md)')
        self.put('scripts/admin-operations.test.mjs', 'assert.equal(status, 403)')
        self.check()
        self.put('app/api/admin/feedback/route.ts', 'private content')
        self.check(error='feedback')

    def test_admin_evidence_routes_share_the_trust_contract(self):
        self.put('scripts/check-claims.mjs', 'fixture')
        self.put('app/api/admin/trust-chats/route.ts', 'conversation photos')
        self.check(error='trust: app/api/admin/trust-chats')
        self.put('lib/trust-handbook.json', '{"title":"Review evidence"}')
        self.put('scripts/trust-operations.test.mjs', 'assert.equal(status, 403)')
        self.check()

    def test_admin_and_public_site(self):
        self.put('scripts/check-claims.mjs', 'fixture')
        self.put('app/api/admin/feedback/route.ts', 'new handler')
        self.check(error='feedback')
        self.put('docs/feedback.md', 'Feedback is staff only.')
        self.put('scripts/feedback.test.mjs', 'assert.equal(userAccess, false)')
        self.check(error='add a Markdown link')
        self.put('README.md', '[Feedback](docs/feedback.md)')
        self.check()
        self.put('app/(site)/[locale]/housing/page.tsx', 'edited')
        self.check(error='housing')
        self.put('components/admin/trust-user.tsx', 'updated')
        self.check(error='trust: components/')

    def test_map_and_shop_changes_cannot_borrow_community_evidence(self):
        self.put(INDEX, '[Auth](auth.md) [Community](community.md)')
        self.put('docs/features/community.md', 'Community comments.')
        self.put('src/features/community/replies.test.ts', 'expect(replies).toHaveLength(2)')
        self.put('src/features/community/queries/useNeighborhoodMap.ts', 'readPins()')
        self.put('src/features/community/screens/CommunityMapScreen.tsx', 'renderMap()')
        self.put('src/features/community/queries/useShopSearch.ts', 'readDirectory()')
        log = self.check(error='MISSING DOC')
        self.assertIn('map (2 paths)', log)
        self.assertIn('shops (1 paths)', log)
        self.put(INDEX, '[Auth](auth.md) [Community](community.md) [Map](community-map.md) [Shop](shop-guide.md)')
        self.put('docs/features/community-map.md', 'Drop old pins on block.')
        self.put('docs/features/shop-guide.md', 'Search names.')
        self.check(error='MISSING TEST')
        self.put('src/features/community/queries/useNeighborhoodMap.test.tsx', 'expect(pins).toHaveLength(0)')
        self.check(error='shops:')
        self.put('src/features/community/components/CommunityShopSearch.test.tsx', 'expect(items).toHaveLength(1)')
        self.check()

    def test_ownership_needs_more_than_shop_discovery(self):
        self.put(INDEX, '[Auth](auth.md) [Shop](shop-guide.md) [Owner](shop-ownership.md)')
        self.put('docs/features/shop-guide.md', 'Search names.')
        self.put('src/features/community/queries/useShopSearch.test.ts', 'assert.equal(matches.length, 1)')
        self.put('src/features/shops/queries/shopApplicationApi.ts', 'submit()')
        self.put('app/shops/claim.tsx', 'claim()')
        self.put('supabase/migrations/20260101_shop_application_review.sql', 'select true')
        self.assertIn('shop-ownership (3 paths)', self.check(error='MISSING DOC'))
        self.put('docs/features/shop-ownership.md', 'Only the applicant may submit.')
        self.check(error='MISSING TEST')
        self.put('src/features/shops/screens/ShopClaimScreen.test.tsx', 'expect(owner).toBe(true)')
        self.check()

    def test_admin_review_requires_ownership_evidence(self):
        self.put('scripts/check-claims.mjs', 'fixture')
        self.put('README.md', '[Directory](docs/shop-guide.md) [Review](docs/shop-ownership.md)')
        self.put('docs/shop-guide.md', 'Search by address.')
        self.put('scripts/shop-guide.test.mjs', 'assert.equal(matches.length, 1)')
        self.put('app/(admin)/admin-super/dashboard/shop-requests/page.tsx', 'renderQueue()')
        self.put('components/admin/shop-requests.tsx', 'saveReview()')
        self.put('lib/shop-review.ts', 'validateApproval()')
        self.assertIn('shop-ownership (3 paths)', self.check(error='MISSING DOC'))
        self.put('docs/shop-ownership.md', 'Review with independent proof.')
        self.check(error='MISSING TEST')
        self.put('scripts/shop-ownership.test.mjs', 'assert.equal(review.valid, true)')
        self.check()

    def test_push_and_permission_changes_cannot_borrow_chat_evidence(self):
        self.put(INDEX, '[Auth](auth.md) [Chat](chat.md)')
        self.put('docs/features/chat.md', 'Delivery and reads.')
        self.put('src/features/chat/hooks/useRead.test.ts', 'expect(read).toBe(true)')
        self.put('src/features/chat/hooks/useRegisterPushToken.ts', 'rotate()')
        self.put('src/features/notification-opt-in/hooks/useNotificationPermission.ts', 'request()')
        self.put('supabase/functions/notification-push/index.ts', 'send()')
        self.put('supabase/functions/_shared/push/apns.ts', 'sendNative()')
        self.assertIn('notifications (4 paths)', self.check(error='MISSING DOC'))
        self.put(INDEX, '[Auth](auth.md) [Chat](chat.md) [Notifications](notifications.md)')
        self.put('docs/features/notifications.md', 'Owner scoped delivery.')
        self.check(error='MISSING TEST')
        self.put('supabase/functions/_shared/push/apns.test.ts', 'expect(topic).toBeDefined()')
        self.check()

    def test_bond_routes_require_the_corresponding_screen_tests(self):
        self.put(INDEX, '[Auth](auth.md) [Payouts](payouts.md) [Bond](no-show-bond.md)')
        self.put('docs/features/payouts.md', 'Seller account setup.')
        self.put('app/bond-payment-methods.tsx', 'export default withMemberProfile(Cards)')
        self.put('app/bond-account.tsx', 'export default withMemberProfile(Account)')
        self.put('src/features/chat/screens/BondAccountScreen.test.tsx', 'test("account", verifyAccount)')
        self.put('src/features/chat/screens/ChatRoomScreen.test.tsx', 'test("room", verifyChat)')
        log = self.check(error='ERROR: bond-payment-methods:')
        self.assertNotIn('ERROR: bond-account:', log)
        self.put('docs/features/no-show-bond.md', 'Payment methods require a member.')
        self.check(error='MISSING TEST')
        self.put('src/features/chat/screens/BondPaymentMethodsScreen.test.tsx', 'test("card", verifyCard)')
        self.check()
        self.git('add', '.')
        self.check('--staged')

    def test_filter_and_detail_history_require_distinct_evidence(self):
        self.put(INDEX, '[Auth](auth.md) [Filters](behavior-history.md) [Views](view-history.md)')
        self.put('docs/features/behavior-history.md', 'Active filter changes.')
        self.put('src/shared/hooks/useFeedFilterHistory.ts', 'export const filter = true')
        self.put('src/shared/hooks/useFeedFilterHistory.test.tsx', 'test("filter", verifyFilter)')
        self.put('src/shared/hooks/useRecordDetailHistory.ts', 'export const detail = true')
        self.put('src/features/post-detail/queries/usePost.test.tsx', 'test("post", verifyPost)')
        log = self.check(error='ERROR: use-record-detail-history:')
        self.assertNotIn('ERROR: use-feed-filter-history:', log)
        self.put('docs/features/view-history.md', 'Dwell and account changes.')
        self.check(error='MISSING TEST')
        self.put('src/features/post-detail/queries/useRecordViewHistory.test.tsx', 'test("visit", verifyVisit)')
        self.check()
        self.check('--range', self.start, self.commit())

    def test_payment_and_history_evidence_cannot_cover_generated_types(self):
        self.put(INDEX, '[Auth](auth.md) [Views](view-history.md) [Bond](no-show-bond.md)')
        self.put('docs/features/view-history.md', 'View timing.')
        self.put('docs/features/no-show-bond.md', 'Card access.')
        self.put('src/features/chat/screens/BondPaymentMethodsScreen.test.tsx', 'test("card", verifyCard)')
        self.put('src/features/post-detail/queries/useRecordViewHistory.test.tsx', 'test("visit", verifyVisit)')
        self.put('src/lib/supabase/types.ts', 'export type Database = {}')
        self.check(error='ERROR: types:')

    def test_posthog_guest_doc_and_development_boundary(self):
        self.put('src/lib/posthog.ts', 'export const developer = true')
        self.put(INDEX, '[Auth](auth.md) [Guest](anonymous-open-tracking.md)')
        self.put('docs/features/anonymous-open-tracking.md', 'Guest analytics in development.')
        self.put('src/lib/sentry.test.tsx', 'it("errors", checkErrors)')
        self.check(error='ERROR: posthog:')
        self.put('src/lib/telemetryDevelopment.test.tsx', 'it("guest", checkAnalytics)')
        self.check()
        self.check('--range', self.start, self.commit())

    def test_dialog_requires_shared_design_and_own_test(self):
        self.put('src/ui/FloatingDialogFrame.tsx', 'export const frame = 1')
        self.put('docs/design/component-decisions.md', 'Keep child controls accessible')
        self.put('src/features/auth/components/BanDeleteConfirmModal.test.tsx', 'it("cancel", cancel)')
        self.check(error='ERROR: floating-dialog-frame:')
        self.put('src/ui/FloatingDialogFrame.test.tsx', 'it("separate buttons", verify)')
        self.check()
        self.git('add', 'src')
        self.check('--staged', error='ERROR: floating-dialog-frame:')
        self.git('add', 'docs')
        self.check('--staged')

    def test_generated_rpc_evidence_is_limited_to_the_changed_contracts(self):
        path = 'src/lib/supabase/types.ts'
        def schema(*functions):
            blocks = ''.join('      ' + name + ': {\n        Returns: string\n      }\n' for name in functions)
            return '  public: {\n    Functions: {\n' + blocks + '    }\n  }\n'
        self.put(path, schema('unrelated'))
        base = self.commit()
        both = schema('unrelated', 'get_trade_review_state_v4', 'dispute_trade_v2')
        self.put(path, both)
        self.put(INDEX, '[Auth](auth.md)\n[Review](trade-review.md)')
        self.put('docs/features/trade-review.md', 'Dispute and review state')
        self.put('src/features/trade-review/queries/useTradeReviewState.test.tsx', 'it("target", check)')
        self.check(error='ERROR: types:')
        self.put('src/features/trade-review/queries/useSubmitTradeReview.test.tsx', 'it("submit", send)')
        self.check()
        self.git('add', '.')
        self.put(path, both.replace('unrelated', 'something_else'))
        self.check(error='ERROR: types:')
        self.check('--staged')
        self.put(path, both.replace('Functions:', 'Tables:'))
        self.check(error='ERROR: types:')
        self.put(path, both)
        self.check('--range', base, self.commit())

    def test_bond_worker_needs_payment_evidence(self):
        self.put('supabase/functions/bond-worker/index.ts', 'syncBondRefunds(s)')
        self.put(INDEX, '[Auth](auth.md) [Bonds](no-show-bond.md)')
        self.put('docs/features/no-show-bond.md', 'Manual refunds are included.')
        self.check(error='payments:')
        self.put('supabase/tests/payment_operations_test.ts', 'Deno.test("refunds", sync)')
        self.check()

    def test_clean_merge_and_valid_edge_commit(self):
        branch = self.git('branch', '--show-current')
        self.git('checkout', '-qb', 'topic')
        self.put('supabase/functions/send-otp/index.ts', 'changed')
        self.put('supabase/functions/send-otp/index.test.ts', 'test("no retries", handler)')
        self.put(DOC, 'No retries.')
        self.commit()
        self.git('checkout', '-q', branch)
        self.put('docs/ci.md', 'other change')
        self.commit()
        self.git('-c', 'user.email=test@example.invalid', '-c', 'user.name=Fixture',
                 'merge', '-q', '--no-edit', 'topic')
        self.check('--range', self.start, 'HEAD')

    def install_hook(self):
        hook = self.root / '.hooks/commit-msg'
        self.put('.hooks/commit-msg', '#!/bin/sh\npython3 scripts/feature-check.py --message "$1" > hook-output\n')
        hook.chmod(0o755)

    def test_real_merge_preserves_incoming_trailers(self):
        branch = self.git('branch', '--show-current')
        self.git('checkout', '-qb', 'topic')
        self.put('src/features/auth/old.ts', 'existing helper')
        self.commit('Move helper\n\nFeature-unchanged: auth Moved without changing the public API.')
        self.git('checkout', '-q', branch)
        self.install_hook()
        self.git('-c', 'user.email=test@example.invalid', '-c', 'user.name=Fixture',
                 'merge', '--no-ff', '-q', '--no-edit', 'topic')
        self.assertIn('merge', (self.root / 'hook-output').read_text())
        self.check('--range', self.start, 'HEAD')

    def test_exact_revert_and_false_claim(self):
        self.edit()
        self.put(DOC, 'Current sign in behaviour.\nThree attempts.')
        self.put(TEST, (self.root / TEST).read_text() + '\nexpect(retries).toBe(3)')
        earlier = self.commit()
        self.git('revert', '--no-commit', earlier)
        self.put('.git/msg', 'Revert\n\nThis reverts commit ' + earlier + '.\n')
        self.check('--message', '.git/msg')
        self.put(SRC, 'export const retries = 27;')
        self.git('add', SRC)
        self.check('--message', '.git/msg', error='MISSING TEST')
        self.put(SRC, 'export const retries = 2;')
        head = self.commit('Revert\n\nThis reverts commit ' + earlier + '.')
        self.check('--range', self.start, head)

    def test_locale_changes_match_owning_feature_and_markdown_bullets(self):
        self.edit()
        self.put('src/i18n/locales/ko.ts', '새 안내문')
        self.put(DOC, 'Current sign in behaviour.\n**Three attempts.**')
        self.put(TEST, 'expect(retries).toBe(3)')
        self.check()
        self.put(SRC, 'export const retries = 2;')
        self.put('docs/i18n.md', 'Locale fallback')
        self.put('src/i18n/fallback.test.ts', 'expect(locale).toBe("en")')
        self.check()

    def test_import_only_and_version_only(self):
        self.put('app.config.ts', "  version: '1.1.0',\n")
        self.commit()
        self.put('app.config.ts', "  version: '1.1.1',\n")
        self.check()
        self.put('app.config.ts', "  version: '1.1.1',\n  permissions: [],\n")
        self.check(error='app.config.ts')
        (self.root / 'app.config.ts').write_text("  version: '1.1.0',\n")
        self.edit()
        self.put(DOC, 'Updated retry count')
        self.put(TEST, "import { x } from './x';\n"+(self.root / TEST).read_text())
        self.check(error='MISSING TEST')


    def test_manual_merge_resolution_requires_evidence_in_ci(self):
        branch = self.git('branch', '--show-current')
        self.git('checkout', '-qb', 'topic')
        self.put(SRC, 'const name = "first"')
        self.commit('Rename\n\nFeature-unchanged: auth Only local variable names changed.')
        self.git('checkout', '-q', branch)
        self.put(SRC, 'const name = "second"')
        self.commit('Rename\n\nFeature-unchanged: auth Only local variable names changed.')
        with self.assertRaises(subprocess.CalledProcessError):
            self.git('-c', 'user.email=test@example.invalid', '-c', 'user.name=Fixture',
                     'merge', '-q', '--no-edit', 'topic')
        self.install_hook()
        self.put(SRC, 'export const retries = 7;')
        head = self.commit('Resolve with new behaviour')
        self.check('--range', self.start, head, error='MISSING TEST')

    def test_docs_only(self):
        self.put(DOC, 'Updated wording')
        self.check()


if __name__ == '__main__':
    unittest.main()
