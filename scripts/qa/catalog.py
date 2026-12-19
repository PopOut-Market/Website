"""Read a Git snapshot, then bind the feature inventory to its actual files."""
from collections import defaultdict
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import runpy
import subprocess

HERE = Path(__file__).resolve().parent
KINDS = ('code', 'docs', 'tests', 'device', 'staging', 'admin')
CHANNELS = ('iphone', 'galaxy', 'staging', 'admin', 'web')
BASELINE = {'app': '48e7b04a8f44c0935692ecf391e2fb3fcbac386a',
            'web': 'd1002e7e0b9bb5878afc470653f5022f16325f4d'}
CONFIG = {'package-lock.json', 'app.config.ts', 'app.config.js', 'eas.json',
          'babel.config.js', 'metro.config.js', 'tsconfig.json', 'next.config.ts',
          'supabase/config.toml'}


def digest(obj):
    return sha256(json.dumps(obj, sort_keys=True).encode()).hexdigest()


def git(root, *args):
    # In particular do not use the caller's temporary Git index for the sibling.
    env = None if root == Path.cwd() else {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}
    return subprocess.check_output(['git', '-C', str(root), *args], env=env).decode()


def csv(value):
    return value.split(',') if value else []


def table(text, header):
    lines = text.splitlines()
    if not lines or lines[0].split('\t') != header.split():
        raise ValueError('Unexpected QA catalog header: ' + header)
    for line in lines[1:]:
        fields = line.split('\t')
        if len(fields) != len(header.split()):
            raise ValueError('Invalid QA catalog row: ' + line[:90])
        yield ['' if f == '-' else f for f in fields]


def revision(root, value):
    return git(root, 'rev-parse', '--verify', '--quiet', '--end-of-options', value + '^{commit}').strip()


class Repo:
    def __init__(self, root, target='', base=None):
        self.root = root
        self.web = (root / 'scripts/check-claims.mjs').is_file()
        self.key = 'web' if self.web else 'app'
        self.rev = target
        self.head = revision(root, target if target not in ('', ':') else 'HEAD')
        self.files = {}
        self.dirty = set()
        if target in ('', ':'):
            for line in self.git('ls-files', '--stage', '-z').split('\0')[:-1]:
                meta, path = line.split('\t', 1)
                mode, oid, stage = meta.split()
                if stage != '0':
                    raise ValueError('Resolve merge conflict: ' + path)
                if mode.startswith('100'):
                    self.files[path] = oid
        else:
            for line in self.git('ls-tree', '-rz', self.head).split('\0')[:-1]:
                meta, path = line.split('\t', 1)
                if meta.startswith('100'):
                    self.files[path] = meta.split()[2]
        if not target:
            self.dirty = set(self.git('diff', '--name-only', '--no-renames', '-z').split('\0')[:-1])
            self.dirty.update(self.git('ls-files', '--others', '--exclude-standard', '-z').split('\0')[:-1])
            for p in self.dirty:
                f = root / p
                if f.is_file() and not f.is_symlink():
                    self.files[p] = None
                else:
                    self.files.pop(p, None)
        self.changed = set(self.files) if base == ':root' else self.diff(base or self.head)
        self.history = None
        if self.git('rev-parse', '--is-shallow-repository').strip() == 'false':
            # A fresh checkout may not have the dated audit's source revision.
            try:
                self.history = self.diff(revision(root, BASELINE[self.key]))
            except subprocess.CalledProcessError:
                pass
        # Reuse the repository checker vocabulary without loading sibling code.
        prev = Path.cwd()
        try:
            os.chdir(root)
            self.rules = runpy.run_path(str(HERE.parent / 'feature-check.py'))
        finally:
            os.chdir(prev)

    def git(self, *args):
        return git(self.root, *args)

    def diff(self, base):
        flags = ['--cached', base] if self.rev == ':' else [base, self.head] if self.rev else [base]
        return set(self.git('diff', '--name-only', '--no-renames', '-z', *flags, '--').split('\0')[:-1]) | self.dirty

    def read(self, path):
        if path not in self.files:
            raise ValueError(f'Missing {self.key}/{path}')
        if not self.rev:
            return (self.root / path).read_text(encoding='utf8')
        return self.git('cat-file', 'blob', self.files[path])

    def oid(self, path):
        if self.files[path] is None:
            # Worktree and committed versions of an identical file have one ID.
            self.files[path] = self.git('hash-object', '--no-filters', '--', path).strip()
        return self.files[path]

    def kind(self, p):
        if self.rules['test_file'](p):
            return 'device' if p.endswith(('.yaml', '.yml')) else 'tests'
        if self.rules['document'](p):
            return 'docs'
        if self.rules['product'](p) or p in CONFIG:
            return 'code'
        if p.startswith(('e2e/iphone/', 'e2e/regression/')) and p.endswith(('.py', '.swift', '.cjs')):
            return 'device'
        return None


def feature(title, group, channels, past=(), auto=False):
    if not title.strip() or not set(past) <= set(channels) <= set(CHANNELS):
        raise ValueError(f'Invalid title or evidence channels: {title}')
    return dict(title=title, group=group, channels=list(channels), past=list(past),
                auto=auto, **{k: [] for k in KINDS})


def roles(repo, path):
    if not repo.web and path.startswith('src/features/'):
        return {repo.rules['owner'](path)}
    return repo.rules['related'](path)


def group_for(repo, path, areas):
    possible = roles(repo, path)
    return [g for g, (_, aliases, _) in areas.items() if possible.intersection(aliases)]


def module(p):
    if p.startswith(('supabase/functions/', 'src/features/')) and p.count('/') >= 3:
        if p.split('/')[2] != '_shared':
            return '/'.join(p.split('/')[:3])
    return ''


def load(repo, areas):
    rows, links = {}, defaultdict(lambda: defaultdict(set))
    for key, name, channels, old in table(repo.read('qa/features.tsv'), 'id title channels observed_20261219'):
        if key in rows or key[:2] not in areas or not re.fullmatch(r'\d{2}\.[a-z0-9-]+', key):
            raise ValueError('Duplicate/invalid QA feature: ' + key)
        rows[key] = feature(name, key[:2], csv(channels), csv(old))
    repo.references = set()
    for path, kind, ids in table(repo.read('qa/paths.tsv'), 'path kind features'):
        if path not in repo.files:
            raise ValueError(f'{path} removed or renamed. Update qa/paths.tsv with its replacement or retirement.')
        if kind in links[path] or (kind, ids) != ('reference', '') and (
                kind not in KINDS or not ids or not set(csv(ids)) <= rows.keys()):
            raise ValueError('Invalid QA link: ' + path)
        if kind == 'reference':
            repo.references.add(path)
        links[path][kind].update(csv(ids))
    discover(repo, areas, rows, links)
    for p, kinds in links.items():
        for kind, ids in kinds.items():
            for key in ids:
                rows[key].setdefault(kind, []).append(repo.key + '/' + p)
    return rows


def discover(repo, areas, rows, links):
    """New feature modules and owning guides yield stable keys, including inside an existing area."""
    existing = set(repo.read('qa/modules.txt').splitlines()) if not repo.web else set()
    words = repo.rules['words']
    candidates = {p: repo.kind(p) for p in sorted(repo.files.keys() - links.keys())}
    candidates = {p: k for p, k in candidates.items() if k}
    by_area = defaultdict(set)
    for key, r in rows.items():
        by_area[r['group']].add(key)
    auto = {}
    for p, k in candidates.items():
        folder = module(p)
        if k == 'code' and folder and folder not in existing:
            auto.setdefault(words(folder.split('/')[-1]), []).append(p)
        if k == 'code' and p.startswith('app/') and p.endswith(('/page.tsx' if repo.web else '.tsx')):
            # A route without a curated link is visible even inside an old module.
            bits = [words(b) for b in Path(p).with_suffix('').parts[1:]
                    if b not in ('index', 'page', '_layout') and not b.startswith(('(', '[', '+'))]
            if bits:
                auto.setdefault(bits[-1], []).append(p)
        if k == 'docs' and (p.startswith('docs/features/') or repo.web and p.startswith('docs/')):
            slug = words(Path(p).stem.removesuffix('-implementation'))
            auto.setdefault(slug, []).append(p)

    for slug, entries in sorted(auto.items()):
        if not re.fullmatch('[a-z0-9-]+', slug):
            raise ValueError('Use a slug or explicit QA row for ' + entries[0])
        groups = [g for p in entries for g in group_for(repo, p, areas)]
        g = groups[0] if groups else '00'
        key = 'new-' + repo.key + '-' + slug
        docs = [p for p in entries if candidates[p] == 'docs']
        title = slug
        if docs:
            heading = re.search(r'^#\s+(.+)$', repo.read(docs[0]), re.M)
            if heading:
                title = heading[1][:140]
        names = ['admin' if any('admin' in p for p in entries) else 'web'] if repo.web else (
            ['staging'] if all(p.startswith('supabase/') for p in entries if p not in docs) and
            len(entries) > len(docs) else ['iphone', 'galaxy', 'staging'])
        rows[key] = feature(title, g, names, auto=True)
        by_area[g].add(key)
        for p in entries:
            links[p][candidates[p]].add(key)
        # Only the owning module or an exact standalone test name is
        # evidence. A token in another feature's test is not a match.
        folders = {module(p) for p in entries if module(p)}
        for p, k in candidates.items():
            if p in entries or k == 'docs':
                continue
            stem = words(Path(p).name.split('.')[0])
            if (module(p) in folders or
                    (not folders and stem == slug and (not module(p) or k != 'tests'))):
                links[p][k].add(key)

    # Prefer colocated regression evidence to a broad area match.
    for p, k in candidates.items():
        if k != 'tests' or '.test.' not in p:
            continue
        source = p.replace('.test.', '.')
        if source in links:
            links[p][k].update(links[source].get('code', set()))
    for p, k in candidates.items():
        if any(links[p].values()):
            continue
        groups = group_for(repo, p, areas)
        if p in CONFIG or p.startswith(('src/ui/', 'src/shared/', 'src/i18n/', 'src/shell/', 'supabase/functions/_shared/')):
            groups = list(by_area)
        elif not any(by_area.get(g) for g in groups):
            if repo.web:
                groups = ['18' if 'admin' in p else '20']
            elif p.startswith('src/lib/'):
                groups = list(by_area)
            elif p.startswith('e2e/'):
                groups = ['21']
            else:
                groups = ['21'] if p.startswith('supabase/') else ['01']
        for g in groups:
            ids = by_area[g]
            # Scope-only inputs invalidate evidence but are not a claim that a
            # particular test covers every feature in this group.
            if ids:
                links[p]['scope'].update(ids)


def inventory(repos):
    areas = json.loads(repos[0].read('qa/areas.json'))
    for g, (title, aliases, targets) in areas.items():
        if not re.fullmatch(r'\d\d', g) or not title or not all(t[:2] in areas for t in targets):
            raise ValueError('Invalid QA area: ' + g)
    rows = {}
    for repo in repos:
        if json.loads(repo.read('qa/areas.json')) != areas:
            raise ValueError('app-v2 and Website have different qa/areas.json. Reconcile their dependencies.')
        try:
            local = load(repo, areas)
        except ValueError as exc:
            raise ValueError(f'{repo.key}: {exc}') from exc
        for key, item in local.items():
            if key not in rows:
                rows[key] = item
            else:
                for k in ('title', 'channels', 'group'):
                    if rows[key][k] != item[k]:
                        raise ValueError(f'{key}: conflicting {k} between app and Website')
                for k in (*KINDS, 'scope'):
                    rows[key].setdefault(k, []).extend(item.get(k, []))
    if any(r.key == 'app' for r in repos):
        for g, (_, _, targets) in areas.items():
            for t in targets:
                if len(t) > 2 and t not in rows:
                    raise ValueError(f'{g}: unknown dependency {t}')
    return areas, dict(sorted(rows.items()))
