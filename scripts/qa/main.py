"""Build the QA tree and impact report for a working tree, index or CI revision."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys

from catalog import CHANNELS, HERE, git, revision
from evidence import OUTPUT, annotate, case, live_map, offline, save, verify
from plan import build, checkout


def render(report, dest):
    dest.mkdir(exist_ok=True, parents=True)
    data = json.dumps(report, ensure_ascii=False, separators=(',', ':'))
    html = (HERE / 'report.html').read_text(encoding='utf8')
    for name, content in [('report.json', data), ('index.html', html.replace('/*DATA*/', data.replace('<', r'\u003c')))]:
        tmp = dest / (name + '.' + str(os.getpid()))
        tmp.write_text(content, encoding='utf8')
        tmp.replace(dest / name)
    rows = report['rows']
    new = sum(v['auto'] for v in rows.values())
    print(f"QA · {len(rows)-new} registered + {new} discovered · {len(report['selected'])} affected"
          f" · {len(report['offline'])} offline files selected · {dest}/index.html")
    if len(report['repos']) == 1:
        print('Single repository only. Cross-repository checks remain open.')
    for repo, info in report['repos'].items():
        if not info['history']:
            print(f'{repo}: survey baseline unavailable. Changes since the survey are unknown.')
    if report['fallback']:
        print('Unmapped changes widened the plan:', ', '.join(report['fallback'][:4]))
    for k in report['selected']:
        if rows[k]['auto'] and rows[k]['gaps']:
            print(k, 'needs', ', '.join(rows[k]['gaps']))


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', nargs='?', choices=['report', 'affected', 'verify', 'record'], default='report')
    parser.add_argument('task', nargs='?')
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--staged', action='store_true')
    group.add_argument('--ci', action='store_true')
    group.add_argument('--range', nargs=2)
    group.add_argument('--since')
    parser.add_argument('--file', action='append', default=[])
    parser.add_argument('--feature', action='append', default=[])
    parser.add_argument('--channel', choices=CHANNELS)
    parser.add_argument('--result', choices=['ok', 'failed', 'blocked'])
    parser.add_argument('--case', help='Non-sensitive case ID, e.g. chat-push')
    parser.add_argument('--build', help='Installed build number or deployment SHA')
    args = parser.parse_args()
    if args.action != 'report' and (args.ci or args.range or args.staged):
        parser.error('Run tests only on a working tree')
    if args.action == 'record' and not (args.channel and args.result and args.feature
            and re.fullmatch('[a-z][a-z0-9-]{1,50}', args.case or '')
            and re.fullmatch(r'(?:[0-9]{1,6}|[a-f0-9]{7,40})', args.build or '')):
        parser.error('Record requires --feature, --channel, --case, --build and --result')
    return args


def main():
    args = arguments()
    target, base, dest = '', None, OUTPUT
    if args.staged:
        target, dest = ':', OUTPUT / 'staged'
    elif args.ci or args.range:
        base, target = args.range or (os.environ.get('FEATURE_BASE'), os.environ['FEATURE_HEAD'])
        target = revision(Path.cwd(), target)
        dest = OUTPUT / 'ci'
        if not base or not base.strip('0'):
            installs = git(Path.cwd(), 'log', '--reverse', '--format=%H', '--diff-filter=A',
                           target, '--', 'scripts/feature-check.py').splitlines()
            parents = git(Path.cwd(), 'show', '-s', '--format=%P', installs[0]).split() if installs else []
            base = parents[0] if parents else ':root'
        elif args.ci and os.environ.get('GITHUB_EVENT_NAME') == 'pull_request':
            base = git(Path.cwd(), 'merge-base', revision(Path.cwd(), base), target).strip()
    elif args.since:
        base = args.since
    if base and base != ':root':
        base = revision(Path.cwd(), base)
    repos = checkout(target, base)
    local = next(iter(repos))
    focus = [local + '/' + p for p in args.file]
    if (focus or args.feature or args.since) and not target:
        dest = OUTPUT / 'focus'
    report = build(repos, focus, args.feature)
    report['mode'] = dest.name
    report['commands'] = live_map(repos['app'], report) if 'app' in repos else {}
    cases, status = [], 0
    if args.action == 'affected':
        cases, status = offline(report, repos)
    elif args.action == 'verify':
        if local != 'app':
            raise ValueError('Run live commands from app-v2')
        cases, status = verify(report, args.task)
    elif args.action == 'record':
        for key in args.feature:
            if args.channel not in report['rows'][key]['channels']:
                raise ValueError('Unexpected channel for ' + key)
            item = case(report, key, args.channel, args.case, args.result)
            item['build'] = args.build
            cases.append(item)
    if cases:
        save(report, cases)
        repos = checkout(target, base)
        current = build(repos, focus, args.feature)
        if any(current['rows'].get(x['key'], {}).get('stamp') != x['stamp'] for x in cases):
            print('Inputs changed during the run. Recheck the affected features.')
            status = 1
        current.update(mode=report['mode'], commands=report['commands'])
        report = current
    roots = [] if target else [r.root for r in repos.values()]
    annotate(report, roots)
    render(report, dest)
    if cases and dest != OUTPUT:
        full = build(repos)
        full.update(mode=OUTPUT.name, commands=report['commands'])
        annotate(full, roots)
        render(full, OUTPUT)
    for key, row in report['rows'].items():
        if row['auto'] and any(p.split('/', 1)[1].startswith(('src/features/', 'supabase/functions/'))
                               for p in set(row['direct']).intersection(row['code'])) and (
                not row['tests'] or not row['docs']):
            raise ValueError(key + ': link an owning guide and regression, or explicitly map its paths in qa/paths.tsv')
    return status


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (KeyError, ValueError, OSError, subprocess.CalledProcessError) as exc:
        sys.exit('QA check failed: ' + str(exc))
