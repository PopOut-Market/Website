"""Exercise the real QA CLI on small, isolated Git fixtures."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from catalog import HERE
from evidence import verify
from plan import runner

ENV = {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
CHAT = 'src/features/chat/bubble.ts'
DOC = 'docs/features/chat.md'
TEST = 'src/features/chat/bubble.test.ts'
HEAD = 'id\ttitle\tchannels\tobserved_20261219\n'
LINKS = 'path\tkind\tfeatures\n'


def put(root, path, text):
    dest = root / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text)


def git(root, *args):
    return subprocess.check_output(['git', *args], cwd=root, text=True, env=ENV).strip()


def commit(root):
    git(root, 'add', '.')
    git(root, '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'test')
    return git(root, 'rev-parse', 'HEAD')


class Automation(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name) / 'app-v2'
        self.web = self.root.parent / 'Website'
        for root in [self.root, self.web]:
            root.mkdir()
            git(root, 'init', '-q')
            areas = json.loads((HERE.parents[1] / 'qa/areas.json').read_text())
            for row in areas.values():
                row[2] = [g for g in row[2] if len(g) == 2]
            put(root, 'qa/areas.json', json.dumps(areas))
            put(root, '.gitignore', '/qa-output/\n')
        put(self.web, 'scripts/check-claims.mjs', '')
        put(self.web, 'qa/features.tsv', HEAD + '19.01\tAdmin\tadmin\t-\n')
        put(self.web, 'qa/paths.tsv', LINKS + 'scripts/admin.test.mjs\ttests\t19.01\nlib/review.ts\tcode\t19.01\n')
        put(self.web, 'lib/review.ts', '')
        put(self.web, 'scripts/admin.test.mjs', 'import {test} from "node:test"; test("review",()=>{});')
        commit(self.web)
        put(self.root, 'qa/modules.txt', 'src/features/chat\n')
        put(self.root, 'qa/features.tsv', HEAD + ''.join(
            f'{k}.01\tname{k}\tiphone,galaxy,staging\tiphone\n' for k in ['01','13','14','15','16']))
        put(self.root, 'qa/paths.tsv', LINKS + f'{CHAT}\tcode\t13.01\n{DOC}\tdocs\t13.01\n{TEST}\ttests\t13.01\n')
        for p in [CHAT, DOC, TEST]:
            put(self.root, p, 'original')
        self.base = commit(self.root)

    def cli(self, *args, fail=False, folder='', web=False, **env):
        root = self.web if web else self.root
        p = subprocess.run([sys.executable, '-B', str(HERE / 'main.py'), *args], cwd=root,
                           capture_output=True, text=True, env={**ENV, **env})
        if fail:
            self.assertNotEqual(p.returncode, 0)
            return p.stdout + p.stderr
        self.assertEqual(p.returncode, 0, p.stdout + p.stderr)
        return json.loads((root / 'qa-output' / folder / 'report.json').read_text())

    def test_impact_and_cross_checkout(self):
        put(self.root, CHAT, 'changed')
        d = self.cli()
        self.assertEqual(d['selected'], ['13.01','14.01','15.01','16.01','19.01'])
        self.assertEqual(d['offline'], ['app/' + TEST, 'web/scripts/admin.test.mjs'])
        self.assertEqual(d['rows']['15.01']['via'], ['13'])
        self.assertEqual(self.cli(web=True)['selected'], d['selected'])
        put(self.root, CHAT, 'original')
        put(self.root, DOC, 'docs')
        self.assertEqual(self.cli()['selected'], ['13.01'])

    def test_discovery_draft_and_new_module(self):
        put(self.root, 'docs/features/inbox.md', '# Inbox </script>')
        k = 'new-app-inbox'
        self.assertIn('code', self.cli()['rows'][k]['gaps'])
        self.assertNotIn('Inbox </script>', (self.root/'qa-output/index.html').read_text())
        put(self.root, 'src/features/inbox/reader.ts', 'feature')
        self.assertIn('regression', self.cli(fail=True))
        put(self.root, 'src/features/inbox/reader.test.ts', 'test')
        d = self.cli()
        self.assertEqual(d['rows'][k]['gaps'], ['device'])
        self.assertIn('app/src/features/inbox/reader.test.ts', d['offline'])
        commit(self.root)
        self.assertIn(k, self.cli()['rows'])

    def test_index_isolated_from_dirty_worktree_and_sibling(self):
        put(self.root, CHAT, 'staged')
        git(self.root, 'add', CHAT)
        (self.root / DOC).unlink()
        self.assertIn('removed or renamed', self.cli(fail=True))
        d = self.cli('--staged', folder='staged')
        self.assertEqual(d['rows']['13.01']['direct'], ['app/' + CHAT])
        self.assertNotIn('web', d['repos'])

    def test_ci_reads_exact_head(self):
        put(self.root, CHAT, 'pushed')
        head = commit(self.root)
        put(self.root, DOC, 'uncommitted')
        d = self.cli('--ci', folder='ci', FEATURE_BASE=self.base, FEATURE_HEAD=head)
        self.assertEqual(d['rows']['13.01']['direct'], ['app/' + CHAT])
        self.assertEqual(d['rows']['13.01']['states']['iphone'], 'historical')
        self.assertNotIn('web', d['repos'])

    def test_history_failure_and_transitive_expiry(self):
        flags = ['record','--feature','14.01','--case','meet','--channel','iphone','--build','123','--result']
        self.cli(*flags, 'ok', folder='focus')
        def state():
            return self.cli()['rows']['14.01']['states']
        self.assertEqual(state()['iphone'], 'observed')
        self.assertEqual(state()['galaxy'], 'unknown')
        self.cli(*flags, 'blocked', folder='focus')
        self.assertEqual(state()['iphone'], 'attention')
        self.cli(*flags, 'ok', folder='focus')
        put(self.root, CHAT, 'changed')
        self.assertEqual(state()['iphone'], 'stale')
        commit(self.root)
        self.assertEqual(state()['iphone'], 'stale')

    def test_new_observed_build_expires_other_device_cases(self):
        for key, number in [('13.01','110'), ('14.01','111')]:
            self.cli('record','--feature',key,'--case','chat','--channel','galaxy',
                     '--build',number,'--result','ok',folder='focus')
        d = self.cli()
        self.assertEqual(d['rows']['13.01']['states']['galaxy'], 'stale')
        self.assertEqual(d['rows']['14.01']['states']['galaxy'], 'observed')

    def test_website_skip_and_success(self):
        def run():
            return self.cli('affected','--feature','19.01', folder='focus', web=True)
        self.assertEqual(run()['rows']['19.01']['states']['offline'], 'tested')
        put(self.web, 'scripts/admin.test.mjs', 'import {test} from "node:test"; test.skip("skip",()=>{});')
        self.assertIn('Not confirmed', self.cli('affected','--feature','19.01',web=True,fail=True))
        self.assertEqual(self.cli()['rows']['19.01']['states']['offline'], 'attention')

    def test_area_test_is_selected_without_claiming_primary_coverage(self):
        path = 'src/features/chat/extra.test.ts'
        put(self.root, path, 'extra')
        d = self.cli()
        self.assertIn('app/' + path, d['offline'])
        self.assertIn('app/' + path, d['rows']['13.01']['support'])
        self.assertNotIn('app/' + path, d['rows']['13.01']['tests'])

    def test_external_checks_are_not_offline(self):
        for path in ('web/scripts/download-preview.test.mjs', 'web/scripts/a.browser.test.mjs',
                     'app/supabase/tests/secret.staging.sql', 'app/e2e/regression/physical_pair.py'):
            self.assertIsNone(runner(path))

    def test_hook_when_uncommitted_tools_exist(self):
        # Start with an unrelated checkout that predates the QA installation.
        old = self.root.parent / 'old'
        old.mkdir()
        git(old, 'init', '-q')
        put(old, 'docs/features/README.md', '# Index')
        commit(old)
        put(old, 'scripts/qa/main.py', 'raise SystemExit("should not run")')
        put(old, 'message', 'docs update')
        put(old, 'note.md', 'unrelated')
        git(old, 'add', 'note.md')
        def hook():
            return subprocess.run([sys.executable, str(HERE.parent/'feature-check.py'),
                                   '--message', 'message'], cwd=old, env=ENV, capture_output=True, text=True)
        result = hook()
        self.assertEqual(result.returncode, 0, result.stderr)
        git(old, 'add', 'scripts/qa/main.py')
        self.assertIn('Incomplete QA installation', hook().stderr)

    def test_no_incidental_test_link(self):
        put(self.root, 'src/features/map/probe.ts', 'feature')
        put(self.root, 'docs/features/map.md', '# Map')
        put(self.root, 'src/features/chat/useMapFoo.test.ts', 'unrelated')
        self.assertIn('regression', self.cli(fail=True))

    def test_first_push_and_diverged_pr(self):
        put(self.root, 'scripts/feature-check.py', '# installed')
        put(self.root, CHAT, 'on branch')
        first = commit(self.root)
        put(self.root, 'note', 'unrelated last commit')
        head = commit(self.root)
        d = self.cli('--ci', folder='ci', FEATURE_BASE='0'*40, FEATURE_HEAD=head)
        self.assertIn('app/' + CHAT, d['rows']['13.01']['direct'])
        git(self.root, 'checkout', '-q', '-b', 'base-update', self.base)
        put(self.root, DOC, 'only on base branch')
        other = commit(self.root)
        d = self.cli('--ci', folder='ci', FEATURE_BASE=other, FEATURE_HEAD=first,
                     GITHUB_EVENT_NAME='pull_request')
        self.assertEqual(d['rows']['13.01']['direct'], ['app/' + CHAT])
        self.assertFalse(d['repos']['app']['history'])
        self.assertIn('비교 불가', (self.root / 'qa-output/ci/index.html').read_text())

    def test_live_wrapper_with_offline_fixture_and_failure(self):
        task = 'test:fixture:staging'
        path = 'supabase/tests/fake.staging.sql'
        put(self.root, path, 'fixture')
        links = (self.root / 'qa/paths.tsv').read_text()
        put(self.root, 'qa/paths.tsv', links + path + '\tstaging\t13.01\n')
        for code in [0, 1]:
            command = f'node -e "process.exit({code})" {path}'
            put(self.root, 'package.json', json.dumps({'scripts': {task: command}}))
            self.cli('verify', task, fail=bool(code))
            row = self.cli()['rows']['13.01']
            self.assertEqual(row['states']['staging'], 'attention' if code else 'observed')

    def test_live_command_boundaries(self):
        d = self.cli()
        with self.assertRaises(ValueError):
            verify(d, 'release')
        d['commands'] = {'test:pair':['13.01'], 'test:notifications:push':['16.01']}
        with patch('evidence.subprocess.run') as run:
            run.return_value.returncode = 0
            self.assertEqual([c['channel'] for c in verify(d,'test:pair')[0]], ['pair'])
            run.return_value.returncode = 1
            self.assertEqual([c['status'] for c in verify(d,'test:notifications:push')[0]], ['incomplete'] * 2)


if __name__ == '__main__':
    unittest.main()
