"""Use the same dependency edges for choosing tests and expiring observations."""
from collections import defaultdict
import json
from pathlib import Path
import re

from catalog import KINDS, Repo, digest, inventory


def checkout(target='', base=None):
    root = Path.cwd()
    local = Repo(root, target, base)
    repos = {local.key: local}
    sibling = root.parent / ('app-v2' if local.web else 'Website')
    if not target and (sibling / '.git').exists() and (sibling / 'qa/features.tsv').is_file():
        other = Repo(sibling)
        if other.key == local.key:
            raise ValueError('Unexpected sibling repository')
        repos[other.key] = other
    return repos


def runner(path):
    if re.fullmatch(r'app/(?:src/.*\.test\.tsx?|app/.*\.test\.tsx|supabase/functions/.*\.test\.ts)', path):
        return 'jest'
    if path == 'web/scripts/download-preview.test.mjs':
        return None  # Needs a running Website, even when the URL is localhost.
    if re.fullmatch(r'web/scripts/[\w-]+\.test\.mjs', path):
        return 'node'
    return None


def build(repos, focus=(), features=()):
    areas, rows = inventory(list(repos.values()))
    grouped = defaultdict(list)
    inputs, fingerprints, incoming = {}, {}, defaultdict(set)
    owners = defaultdict(set)
    for key, row in rows.items():
        group = row['group']
        grouped[group].append(key)
        paths = set(row.pop('scope', ()))
        for k in KINDS:
            row[k].sort()
            paths.update(row[k])
        inputs[key] = paths
        for path in paths:
            owners[path].add(key)
    changes, historical, info, blobs = set(), set(), {}, {}
    for name, repo in repos.items():
        info[name] = dict(head=repo.head, changes=len(repo.changed), history=repo.history is not None)
        changes.update(name + '/' + p for p in repo.changed)
        historical.update(name + '/' + p for p in (repo.history or ()))
        for p in repo.files:
            full = name + '/' + p
            if full in owners:
                blobs[full] = repo.oid(p)
    for key, row in rows.items():
        files = sorted((p, blobs[p]) for p in inputs[key])
        fingerprints[key] = digest([key, row, files])
    # Documentation and tooling edits need a local check, but do not change
    # the installed behaviour of every downstream consumer.
    def propagates(p):
        return not p.split('/', 1)[1].startswith(('docs/', '.github/', 'scripts/qa/'))

    group_hash = {g: digest(sorted((p, blobs[p]) for p in set().union(*(inputs[k] for k in keys))
                                   if propagates(p))) for g, keys in grouped.items()}
    for g in grouped:
        for to in areas[g][2]:
            for dest in grouped.get(to, [to] if to in rows else []):
                incoming[dest].add(g)

    # A deletion with no surviving anchor or a new shared file must not
    # disappear from the plan. A broad fallback does not grant test coverage.
    unbound = set()
    for path in changes | historical | set(focus):
        name, p = path.split('/', 1)
        if name in repos and p not in repos[name].references and path not in owners and repos[name].kind(p):
            unbound.add(path)
    if focus or features:
        changes = set(focus)
    unknown = (set(features) - rows.keys()) | (set(focus) - owners.keys() - unbound)
    if unknown:
        raise ValueError('No matching feature or source: ' + ', '.join(sorted(unknown)))
    direct, prior = defaultdict(list), set()
    for path in sorted(changes | historical):
        for key in rows if path in unbound else owners.get(path, ()):
            if path in changes:
                direct[key].append(path)
            if path in historical and propagates(path):
                prior.add(rows[key]['group'])
    for key in features:
        direct[key].append(key)
    touched = {rows[k]['group'] for k, paths in direct.items() if k in features or any(propagates(p) for p in paths)}
    selected, tests = [], set()
    history = {}
    if 'app' in repos and 'qa/history.json' in repos['app'].files:
        history = json.loads(repos['app'].read('qa/history.json'))
    for key, row in rows.items():
        row['survey'] = history.get(key, {})
        row['support'] = sorted(p for p in inputs[key] if runner(p) and p not in row['tests'])
        upstream = incoming[key]
        row['stamp'] = digest([fingerprints[key], sorted((g, group_hash[g]) for g in upstream)])
        row['direct'] = direct.get(key, [])
        row['via'] = sorted(upstream & touched)
        row['sinceAudit'] = bool(historical & inputs[key] or upstream & prior or historical & unbound)
        row['gaps'] = [k for k in ('code', 'docs', 'tests') if not row[k]]
        if 'iphone' in row['channels'] and not row['device']:
            row['gaps'].append('device')
        if row['direct'] or row['via']:
            selected.append(key)
            tests.update(row['tests'])
            tests.update(row['support'])
    tests.update(p for p in changes if runner(p) and p in blobs)
    return dict(repos=info, areas={g: a[0] for g, a in areas.items() if g in grouped}, rows=rows,
                selected=selected, fallback=sorted(changes & unbound),
                tests=sorted(tests), offline=sorted(p for p in tests if runner(p)))
