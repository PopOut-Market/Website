"""Check product evidence in the working tree, Git index or individual CI commits.

Distributed with both PopOut repos so CI needs neither a sibling nor credentials.
"""
import argparse
import os
from pathlib import Path
import re
import subprocess
import sys
from collections import defaultdict
from functools import lru_cache

CHECKER = 'scripts/feature-check.py'
WEBSITE = Path('scripts/check-claims.mjs').is_file()
INDEX = 'README.md' if WEBSITE else 'docs/features/README.md'
# Shared vocabulary for routes, feature directories, docs, tests and SQL filenames.
# Exact feature directory names work without adding to this list.
ALIASES = {
    'posthog': 'anonymous-open-tracking telemetry-development',
    'public-copy': 'public-copy content-dates why-popout-copy',
    'trust': 'trust trust-chats trust-meter trust-operations trust-judgment trust-policy trust-handbook trade-review trade-reviews',
    'payments': 'bond bonds bond-worker no-show-bond popout-pay onsite-pay payment payments payouts payment-disputes',
    'appointments': 'appointment appointments meetup meetups meetup-policy',
    'auth': 'auth signup welcome-auth login otp send-otp send-sms-hook sms-delivery-monitor complete-signup',
    'location': 'suburb suburb-picker location reverify-location record-out-of-area participation-verification',
    'account-deletion': 'account-deletion delete-account delete-user',
    'profile': 'me profile profile-photo user-profile user',
    'listing': 'listing listings post post-detail post-management listing-status-control reserved-listing price-history sold-price-display',
    'sell': 'sell posting photo-picker photo-reorder analyze-photos group-photos classify-post-category',
    'chat': 'chat report-user block-user translate-chat-message',
    'community': 'community community-posts search-community translate-community classify-community-post report-community-content community-photo-sweeper',
    'housing': 'housing rentals publish-housing',
    'map': 'map community-map discover-map',
    'shops': 'shop shops shop-guide',
    'shop-ownership': 'shop-ownership shop-application shop-applications shop-requests shop-review abn-lookup',
    'search': 'search search-posts meili-sync',
    'rewards': 'reward rewards vouchers buy-vouchers guest-reward signup-reward invitations reward-history',
    'notifications': 'notification notifications notification-opt-in notification-push direct-push-delivery bump-reminder seller-bump-reminder',
    'content': 'admin-content-review admin-listing-review restricted-listing restricted-community-post report-post content moderation appeals content-reports',
    'sentry': 'sentry error-recovery',
    'viewer': 'guest-viewer',
    'share': 'listing-share share sharing-app-contract app-handoff app-links',
    'home': 'home category interested saved discover',
}
if WEBSITE:
    ALIASES['market'] = 'market fetch-market-listings fetch-market-post-detail'
    ALIASES['public-site'] = 'public-site public-seller contact'
    ALIASES['admin-operations'] = 'admin-server-auth admin-auth-guard overview city-activity user-map team-accounts accounts account-inbox users report reports report-detail search-posts review-author'
NAMES = {name: key for key, values in ALIASES.items() for name in [key, *values.split()]}


def git(*args, stdin=None):
    return subprocess.check_output(['git', *args], input=stdin, encoding='utf-8')


def paths(*args):
    return set(git(*args).split('\0')) - {''}


def words(name):
    return re.sub(r'[^a-z0-9]+', '-', re.sub('([a-z0-9])([A-Z])', r'\1-\2', name).lower()).strip('-')


def areas(name):
    key = words(name.split('.')[0])
    if key in NAMES:
        return {NAMES[key]}
    # A specific alias wins over its shorter parts (community-map vs community).
    matches = set()
    rest = '-' + key + '-'
    for term in sorted(NAMES, key=len, reverse=True):
        if '-' + term + '-' in rest:
            matches.add(NAMES[term])
            rest = rest.replace('-' + term + '-', '-')
    return matches or {key}


ASSOCIATIONS = {'public/.well-known/apple-app-site-association', 'public/.well-known/assetlinks.json'}

# Stable app entry points whose evidence lives in a different feature. Match
# exact paths without extending the meaning of "chat", "payments" or "history".
APP_EVIDENCE = {
    'src/ui/FloatingDialogFrame.tsx': (
        'docs/design/component-decisions.md', 'src/ui/FloatingDialogFrame.test.tsx'),
    'app/bond-account.tsx': (
        'docs/features/payouts.md', 'src/features/chat/screens/BondAccountScreen.test.tsx'),
    'app/bond-payment-methods.tsx': (
        'docs/features/no-show-bond.md', 'src/features/chat/screens/BondPaymentMethodsScreen.test.tsx'),
    'src/shared/hooks/useFeedFilterHistory.ts': (
        'docs/features/behavior-history.md', 'src/shared/hooks/useFeedFilterHistory.test.tsx'),
    'src/shared/hooks/useRecordDetailHistory.ts': (
        'docs/features/view-history.md', 'src/features/post-detail/queries/useRecordViewHistory.test.tsx'),
}


# Generated types have many owners. Only known public function blocks may
# differ. Leave unknown, mixed or reformatted changes for explicit review.
REVIEW_RPCS = {
    'get_trade_review_state_v4': 'src/features/trade-review/queries/useTradeReviewState.test.tsx',
    'dispute_trade_v2': 'src/features/trade-review/queries/useSubmitTradeReview.test.tsx',
}


def review_tests(before, after):
    def split(text):
        schema = re.search(r'^  public: \{\n(?:(?:    .*|)\n)*?^    Functions: \{\n', text, re.M)
        if not schema:
            return text, {}
        start = schema.end()
        end = text.find('\n    }', start)
        if end < 0:
            return text, {}
        blocks = {}

        def extract(match):
            name = match[1]
            if name not in REVIEW_RPCS or name in blocks:
                return match[0]
            blocks[name] = match[0]
            return ''

        rest = re.sub(r'^      (\w+): \{\n(?:        .*\n)*      \}\n', extract, text[start:end+1], flags=re.M)
        return text[:start] + rest + text[end+1:], blocks

    old, a = split(before)
    new, b = split(after)
    if old != new:
        return []
    return [test for name, test in REVIEW_RPCS.items() if a.get(name) != b.get(name)]


def owner(path):
    if WEBSITE and (path in ASSOCIATIONS or path.startswith(('app/l/', 'lib/share-link/'))):
        return 'share'
    bits = path.split('/')
    filename = bits[-1]
    if path.startswith('src/i18n/'):
        return 'i18n'
    if path.startswith(('src/features/chat/hooks/useRegisterPushToken.', 'supabase/functions/_shared/push/')):
        return 'notifications'
    if path.startswith(('src/features/shops/', 'app/shops/')):
        return 'shop-ownership'
    # Map and shop discovery share the Community source folder. Apply the
    # same classification to implementations and their colocated tests.
    if path.startswith('src/features/community/'):
        key = words(filename.split('.')[0])
        if re.search(r'(?:^|-)(?:shop|shops|shopfront)(?:-|$)', key):
            return 'shops'
        if re.search(r'(?:^|-)(?:map|landmark|landmarks|neighborhood|community-place)(?:-|$)', key):
            return 'map'
    if path.startswith(('src/features/', 'supabase/functions/')) and len(bits) >= 4:
        if bits[2] != '_shared':
            return NAMES.get(bits[2], bits[2])
    if path.startswith('app/'):
        route = [b for b in bits[1:] if not b.startswith(('(', '['))]
        if WEBSITE:
            if 'dashboard' in route:
                route = route[route.index('dashboard')+1:]
            elif route[:2] == ['api', 'admin']:
                route = route[2:]
            elif route[:1] == ['api']:
                route = route[1:]
        if route and route[0] not in ('index.tsx', 'page.tsx', 'layout.tsx', '_layout.tsx', 'route.ts'):
            name = words(route[0].split('.')[0])
            return NAMES.get(name, name)
        return 'navigation'
    if path.startswith('web-viewer/'):
        return 'viewer'
    if path.startswith('supabase/migrations/'):
        filename = re.sub(r'^\d+_', '', filename)
    key = words(filename.split('.')[0])
    if key in NAMES:
        return NAMES[key]
    for term in sorted(NAMES, key=len, reverse=True):
        if key.startswith(term + '-'):
            return NAMES[term]
    matches = areas(filename)
    return next(iter(matches)) if len(matches) == 1 else words(filename.split('.')[0])


def product(path):
    if WEBSITE and path in ASSOCIATIONS:
        return True
    if path.startswith(('src/testing/', 'supabase/tests/', 'supabase/checks/')) or re.search(r'/(__tests__|__mocks__)/', path):
        return False
    roots = ('app/', 'components/', 'lib/', 'supabase/') if WEBSITE else (
        'app/', 'src/', 'supabase/', 'web-viewer/')
    return (path.startswith(roots) or path in ('middleware.ts', 'app.config.ts', 'app.config.js')) and bool(
        re.search(r'\.(?:[cm]?[jt]sx?|json|sql|css|toml)$', path))


def document(path):
    if WEBSITE:
        return path == 'lib/trust-handbook.json' or re.fullmatch(r'docs/[^/]+\.md', path)
    return path == 'docs/i18n.md' or path != INDEX and re.fullmatch(r'docs/(?:features|design)/[^/]+\.md', path)


def test_file(path):
    if path.startswith(('src/', 'app/', 'scripts/', 'web-viewer/', 'supabase/')):
        if re.search(r'\.test\.[cm]?[jt]sx?$', path):
            return True
    if re.fullmatch(r'e2e/regression/test_\w+\.py', path):
        return True
    if path.startswith('supabase/tests/'):
        return path.endswith('_test.ts') or (
            path.endswith('.sql') and not re.search('fixture|bootstrap|schema_seed|metadata', path))
    return (path.startswith('e2e/regression/') and path.endswith(('.yaml', '.yml'))) or bool(
        re.fullmatch(r'scripts/(?:test-[^/]+\.py|[^/]+\.staging\.sql)', path))


def related(path):
    result = areas(Path(path).name) | {words(Path(path).name.split('.')[0])}
    if not document(path):
        result.add(owner(path))
        if path.startswith('src/features/'):
            return {owner(path)}
    if path.startswith('e2e/regression/'):
        result.add(path.split('/')[2])
    return result


class Change:
    def __init__(self, base, target):
        self.base, self.target = base, target
        self.supplement = None
        flags = ['--cached'] if target == ':' else [base, target] if target else [base]
        self.changed = paths('diff', '--no-renames', '--name-only', '-z', *flags, '--')
        if not target:
            self.changed.update(paths('ls-files', '--others', '--exclude-standard', '-z'))

    @lru_cache(None)
    def files(self, rev):
        if rev in ('', ':'):
            files = paths('ls-files', '-z')
            if rev == '':
                files = (files | self.changed) - paths('ls-files', '--deleted', '-z')
            return files
        return paths('ls-tree', '-r', '--name-only', '-z', rev)

    @lru_cache(None)
    def read(self, rev, path):
        if path not in self.files(rev):
            return ''
        if rev == '':
            return '' if Path(path).is_symlink() else Path(path).read_text()
        return git('show', (rev.rstrip(':') + ':' + path))

    def evidence(self, path):
        after = self.read(self.target, path)
        before = self.read(self.base, path)
        def clean(s):
            if path.endswith('.md'):
                return re.sub(r'\s+|<!--.*?-->', '', s, flags=re.S)
            return re.sub(r'\s+', '', re.sub(r'^\s*(?://|--|/\*|\*|<!--).*$', '', s, flags=re.M))
        if not clean(after) or clean(before) == clean(after):
            return False
        if test_file(path) and before and set(after.splitlines()) <= set(before.splitlines()):
            return False
        if not before and any(self.read(self.base, old) == after for old in self.removed
                              if test_file(old) or document(old)):
            return False
        if test_file(path):
            additions = set(after.splitlines()) - set(before.splitlines())
            if not any(clean(line) and not line.lstrip().startswith(('import ', 'from ', '#'))
                       for line in additions):
                return False
            # Discard empty scaffolding and fixture-only files.
            return bool(re.search(r'\b(?:(?:it|test|expect|describe)(?:\.\w+)*\s*\(|assert\w*\b|raise\b|select\b|do\s+\$|runFlow:)', after, re.I))
        return True

    def check_index(self):
        index = self.read(self.target, INDEX)
        links = {p.removeprefix('./') for p in re.findall(r'\]\(([^)#]+)(?:#[^)]*)?\)', index)}
        root = '' if WEBSITE else 'docs/features/'
        entries = {p[len(root):] for p in self.files(self.target) if p.startswith(root)
                   and re.fullmatch(r'docs/[^/]+\.md' if WEBSITE else r'[^/]+\.md', p[len(root):])}
        if WEBSITE:
            # Older Website notes predate the feature index.
            legacy = {'docs/' + name + '.md' for name in (
                'APP_LINKS', 'PRIVACY_POLICY_WEBSITE_SOURCE', 'REDESIGN_PLAN',
                'TERMS_OF_USE_WEBSITE_SOURCE', 'branching')}
            entries_to_check = entries - legacy
        else:
            entries_to_check = entries
        for name in sorted(entries_to_check - links - {INDEX.split('/')[-1]}):
            yield f'{INDEX}: add a Markdown link to {name}'
        for name in sorted(links - entries):
            if re.fullmatch(r'docs/[^/]+\.md' if WEBSITE else r'[^/]+\.md', name):
                yield f'{INDEX}: broken link to {name}'

    def exact_revert(self, message):
        match = re.search(r'^This reverts commit ([0-9a-f]{40})\.$', message, re.M)
        if not self.target or not match:
            return False
        original = match[1]
        if subprocess.run(['git', 'merge-base', '--is-ancestor', original, self.base]).returncode:
            return False
        # Compare every affected path, mode and full blob ID, including docs and tests.
        flags = ('diff', '--raw', '--no-abbrev', '--no-renames', '-z')
        proposed = ['--cached'] if self.target == ':' else [self.base, self.target]
        return git(*flags, *proposed, '--') == git(*flags, original, original + '^', '--')

    def version_only(self, path):
        if path != 'app.config.ts':
            return False
        pattern = r"""(?m)^  version: ['"]\d+\.\d+\.\d+['"],$"""
        versions = [self.read(rev, path) for rev in (self.base, self.target)]
        return (all(re.search(pattern, v) for v in versions)
                and len({re.sub(pattern, '', v) for v in versions}) == 1)

    def check(self, message):
        self.removed = self.changed - self.files(self.target)
        if self.target in ('', ':'):
            yield from self.check_index()
        if self.exact_revert(message):
            print('  Verified exact inverse of the original commit')
            return
        sources = defaultdict(list)
        docs, tests = {}, {}
        for path in sorted(self.changed):
            if document(path) or test_file(path):
                supplement = self.supplement
                origin = supplement if supplement and path in supplement.changed else self
                if origin.evidence(path):
                    (docs if document(path) else tests)[path] = related(path)
            elif product(path) and not self.version_only(path):
                sources[owner(path)].append(path)
        # Overrides live in the same commit, so they cannot silently apply to later changes.
        explicit, unchanged = {}, {}
        for line in trailers(message):
            tag, _, value = line.partition(': ')
            if tag.lower() not in ('feature-link', 'feature-unchanged'):
                continue
            scope, _, detail = value.partition(' ')
            if scope not in sources or scope in explicit or scope in unchanged:
                yield f'{tag}: unknown or repeated scope {scope!r}'
            elif tag.lower() == 'feature-link':
                pair = detail.split()
                if len(pair) != 2 or pair[0] not in docs or pair[1] not in tests:
                    yield f'{scope}: Feature-link needs a changed document and a changed test'
                else:
                    explicit[scope] = pair
            elif len(detail.strip()) < 12:
                yield f'{scope}: explain why observable behaviour and regression expectations stay unchanged'
            else:
                unchanged[scope] = detail
        for scope, files in sources.items():
            if (scope == 'i18n' and all(p.startswith('src/i18n/locales/') for p in files)
                    and sources.keys() - unchanged.keys() - {'i18n'} and scope not in explicit):
                print('  Locale files covered by the accompanying feature check')
                continue
            if scope in unchanged:
                print(f'  {scope} ({len(files)} paths): declared unchanged, review commit rationale')
                continue
            if scope in explicit:
                doc, test = explicit[scope]
            elif not WEBSITE and files == ['src/lib/supabase/types.ts']:
                required = review_tests(self.read(self.base, files[0]), self.read(self.target, files[0]))
                guide = 'docs/features/trade-review.md'
                doc = guide if required and guide in docs else ''
                test = ', '.join(required) if all(p in tests for p in required) else ''
            elif not WEBSITE and len(files) == 1 and files[0] in APP_EVIDENCE:
                guide, regression = APP_EVIDENCE[files[0]]
                doc = guide if guide in docs else ''
                test = regression if regression in tests else ''
            else:
                doc, test = [next((p for p in pool if scope in pool[p]), '') for pool in (docs, tests)]
            print(f'  {scope} ({len(files)} paths): {doc or "MISSING DOC"} + {test or "MISSING TEST"}')
            if not doc or not test:
                yield f'{scope}: {files[0]} needs matching feature documentation and regression tests'
        if sources:
            print('  Changed docs:', ', '.join(docs) or 'none')
            print('  Changed tests:', ', '.join(tests) or 'none')


def trailers(message):
    if 'feature-' not in message.lower():
        return []
    return git('interpret-trailers', '--parse', stdin=message).splitlines()


def revision(value):
    return git('rev-parse', '--verify', '--end-of-options', value + '^{commit}').strip()


def commits(base, head):
    head = revision(head)
    for error in Change(head, head).check_index():
        raise SystemExit(error)
    if base and base.strip('0'):
        commit_range = revision(base) + '..' + head
    else:
        # First push of a new branch or a scheduled run. Start at installation.
        installed = git('log', '--reverse', '--format=%H', '--diff-filter=A', head, '--', CHECKER).splitlines()
        if not installed:
            raise SystemExit('Missing feature checker in target history')
        prior = git('show', '-s', '--format=%P', installed[0]).split()
        commit_range = prior[0] + '..' + head if prior else head
    # Newest first so a published omission can be corrected without rewriting history.
    repairs = {}
    for row in git('rev-list', '--topo-order', '--parents', commit_range).splitlines():
        sha, *parents = row.split()
        if not parents:
            continue
        # No retroactive obligations on commits predating installation.
        if not git('ls-tree', sha, '--', CHECKER):
            if git('ls-tree', parents[0], '--', CHECKER):
                raise SystemExit('Feature checker removed at ' + sha)
            continue
        change = Change(parents[0], sha)
        if len(parents) > 1:
            # The branch commits have their own evidence. Inspect only manual resolutions.
            change.changed = paths('show', '--format=', '--remerge-diff', '--name-only', '-z', sha)
        message = git('log', '-1', '--format=%B', sha)
        for line in trailers(message):
            if not line.lower().startswith('feature-repair: '):
                continue
            earlier = line.split(': ', 1)[1]
            if not re.fullmatch('[0-9a-f]{40}', earlier):
                raise SystemExit('Feature-repair requires a full ancestor SHA')
            git('merge-base', '--is-ancestor', earlier, parents[0])
            repairs.setdefault(earlier, sha)
        if sha in repairs:
            # Only evidence from the named repair commit, never unrelated intervening edits.
            fix = repairs[sha]
            patch = Change(fix + '^', fix)
            evidence = {p for p in patch.changed if (document(p) or test_file(p))
                        and p in patch.files(fix)}
            change.supplement = patch
            patch.removed = patch.changed - patch.files(fix)
            change.changed.update(evidence)
            print(f'Rechecking {sha[:10]} with evidence from {fix[:10]}')
        yield sha[:10], change, message


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--staged', action='store_true')
    modes.add_argument('--message', type=Path, help='Check index with Git commit message')
    modes.add_argument('--range', nargs=2, metavar=('BASE', 'HEAD'))
    modes.add_argument('--ci', action='store_true')
    args = parser.parse_args()
    if args.ci or args.range:
        changes = commits(*(args.range or (os.environ.get('FEATURE_BASE'), os.environ['FEATURE_HEAD'])))
    else:
        staged = args.staged or args.message
        if staged and Path(git('rev-parse', '--git-path', 'MERGE_HEAD').strip()).exists():
            print('Local merge: CI checks incoming commits and manual resolutions separately.')
            return
        message = args.message.read_text() if args.message else ''
        changes = [('index' if staged else 'working tree', Change('HEAD', ':' if staged else ''), message)]
    failed = False
    for label, change, message in changes:
        print(f'Feature check · {label} · {len(change.changed)} changed paths')
        for problem in change.check(message):
            failed = True
            print('  ERROR:', problem, file=sys.stderr)
        change.read.cache_clear()
        change.files.cache_clear()
    qa = 'scripts/qa/main.py'
    staged = args.message or args.staged
    installed = bool(git('ls-tree', 'HEAD', '--', qa))
    present = bool(git('ls-files', '--', qa)) if staged else Path(qa).is_file()
    if staged:
        files = paths('ls-files', '-z', '--', 'qa/', 'scripts/qa/')
        needed = {qa, 'qa/areas.json', 'qa/features.tsv', 'qa/paths.tsv',
                  'scripts/qa/catalog.py', 'scripts/qa/plan.py', 'scripts/qa/evidence.py',
                  'scripts/qa/report.html', 'scripts/qa/test_qa.py'}
        if not WEBSITE:
            needed.add('qa/modules.txt')
        if files and not needed <= files:
            sys.exit('Incomplete QA installation in index: ' + ', '.join(sorted(needed - files)))
    if installed and not present:
        sys.exit('Missing QA checker: ' + qa)
    if present:
        mode = ['--staged'] if staged else sys.argv[1:]
        if subprocess.run([sys.executable, '-B', qa, *mode]).returncode:
            sys.exit('QA report failed. See docs/feature-checks.md.')
    if failed:
        sys.exit('Update the owning document and tests together. See docs/feature-checks.md for cross-area links and unchanged behaviour.')


if __name__ == '__main__':
    main()
