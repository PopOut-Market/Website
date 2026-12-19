"""Record only named checks. A suite observation never signs off a release."""
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from uuid import uuid4

from plan import runner

OUTPUT = Path('qa-output')
RUNS = OUTPUT / 'runs'


def save(report, cases):
    if not cases:
        return
    RUNS.mkdir(parents=True, exist_ok=True)
    run = dict(at=datetime.now(timezone.utc).isoformat(timespec='microseconds'),
               heads={k: v['head'] for k, v in report['repos'].items()}, cases=cases)
    dest = RUNS / (uuid4().hex + '.json')
    tmp = dest.with_suffix('.tmp')
    tmp.write_text(json.dumps(run), encoding='utf8')
    tmp.replace(dest)


def case(report, key, channel, name, status):
    return dict(key=key, channel=channel, name=name, status=status,
                stamp=report['rows'][key]['stamp'])


def annotate(report, roots):
    latest = {}
    for root in roots:
        for path in (root / RUNS).glob('*.json'):
            event = json.loads(path.read_text())
            for item in event['cases']:
                name = item['key'], item['channel'], item['name']
                if name not in latest or latest[name]['at'] < event['at']:
                    latest[name] = dict(**item, at=event['at'], heads=event['heads'])
    builds = {}
    for event in latest.values():
        channel = event['channel']
        if channel in ('iphone', 'galaxy') and event.get('build'):
            builds[channel] = max(builds.get(channel, ('', '')), (event['at'], event['build']))
    report['builds'] = {k: v[1] for k, v in builds.items()}
    for row in report['rows'].values():
        row['runs'] = []
    for (key, channel, name), item in sorted(latest.items()):
        row = report['rows'].get(key)
        if row and (channel != 'offline' or (runner(name) and name in row['tests'] + row['support'])):
            item['stale'] = item.pop('stamp') != row['stamp']
            if channel in builds and item.get('build') != builds[channel][1]:
                item['stale'] = True
            row['runs'].append(item)
    for row in report['rows'].values():
        states = {}
        for channel in ['offline', *row['channels']] + (['pair'] if any(x['channel'] == 'pair' for x in row['runs']) else []):
            runs = [x for x in row['runs'] if x['channel'] == channel]
            active = [x for x in runs if not x['stale']]
            current = {x['name'] for x in active if x['status'] == 'ok'}
            if any(x['status'] != 'ok' for x in active):
                state = 'attention'
            elif len(active) < len(runs):
                state = 'stale'
            elif (channel == 'offline' and current and current.intersection(row['tests'])
                  and current == {p for p in row['tests'] + row['support'] if runner(p)}):
                state = 'tested'
            elif channel == 'offline':
                state = 'unknown'
            elif current:
                state = 'observed'
            elif channel in row['past']:
                state = 'stale' if row['sinceAudit'] else 'historical'
            else:
                state = 'unknown'
            states[channel] = state
        row['states'] = states


def jest(root, files):
    with TemporaryDirectory() as folder:
        path = Path(folder) / 'results.json'
        run = subprocess.run([str(root / 'node_modules/.bin/jest'), '--ci', '--runInBand',
                              '--watchman=false', '--json', '--outputFile', str(path),
                              '--runTestsByPath', *files], cwd=root)
        if not path.is_file():
            return {}
        data = json.loads(path.read_text())
        results = {}
        for suite in data['testResults']:
            tests = suite['assertionResults']
            ok = suite['status'] == 'passed' and tests and all(t['status'] == 'passed' for t in tests)
            results[str(Path(suite['name']).relative_to(root))] = 'ok' if ok else 'incomplete'
        if run.returncode and all(v == 'ok' for v in results.values()):
            return {}
        return results


def node(root, files):
    results = {}
    for path in files:
        results.update(node_file(root, path))
    return results


def node_file(root, path):
    run = subprocess.run(['node', '--test', '--test-reporter=tap', path], cwd=root,
                         stdout=subprocess.PIPE, text=True)
    if run.returncode:
        print(run.stdout)
        return {}
    # Node combines nested suites in its summary. Never credit a partial batch.
    if (not re.search(r'^# pass [1-9]', run.stdout, re.M)
            or re.search(r'^# (?:skipped|todo|cancelled) [1-9]', run.stdout, re.M)):
        return {}
    return {path: 'ok'}


def offline(report, repos):
    statuses = {}
    for name, repo in repos.items():
        files = [p.split('/', 1)[1] for p in report['offline'] if p.startswith(name + '/')]
        if not files:
            continue
        print(f'{name} · {len(files)} offline test files', flush=True)
        statuses.update({name + '/' + f: 'incomplete' for f in files})
        try:
            values = (node if repo.web else jest)(repo.root, files)
            statuses.update({name + '/' + f: values[f] for f in files if f in values})
        except (OSError, ValueError, KeyError) as exc:
            print('Test results unavailable:', exc)
    cases = [case(report, key, 'offline', p, statuses[p])
             for key in report['selected'] for kind in ('tests', 'support')
             for p in report['rows'][key][kind] if p in statuses]
    pending = [p for p, result in statuses.items() if result != 'ok']
    if not statuses:
        print('No eligible offline test selected. Other checks remain open.')
    for p in pending:
        print('Not confirmed:', p)
    return cases, int(bool(pending))


def live_map(repo, report):
    # Only allow existing staging/phone commands. Source path association means
    # "related command completed", never that every branch or role ran.
    result = {}
    if repo.web or 'package.json' not in repo.files:
        return result
    for task, command in json.loads(repo.read('package.json'))['scripts'].items():
        if not re.fullmatch(r'test:(?:[a-z-]+:)?(?:staging|pair|notifications:push)', task):
            continue
        # Shared launchers dispatch unrelated journeys by flag. Their file
        # name alone cannot establish which feature was exercised.
        if any(x in command for x in ('physical_pair.py', 'guest_pair.py', 'city_pair.py')):
            continue
        staging = task.endswith(':staging')
        paths = {'app/' + p for p in command.split() if p in repo.files}
        matches = [k for k, v in report['rows'].items()
                   if paths.intersection(v['staging' if staging else 'device'])]
        if matches:
            result[task] = matches
    return result


def verify(report, task):
    keys = report['commands'].get(task)
    if not keys:
        raise ValueError('Choose a mapped command listed in the report')
    status = subprocess.run(['npm', 'run', task]).returncode
    # A paired script can cover different roles on different platforms.
    # Credit individual phones only for a full two-platform push run.
    channels = (['staging'] if task.endswith(':staging') else
                ['iphone', 'galaxy'] if task == 'test:notifications:push' else ['pair'])
    cases = [case(report, k, c, task, 'incomplete' if status else 'ok')
             for k in keys for c in channels if c == 'pair' or c in report['rows'][k]['channels']]
    return cases, status
