"""Install the Website checker without replacing developer-managed hooks."""
import os
from pathlib import Path
import subprocess
import sys

if os.environ.get('CI') or not Path('.git').exists():
    raise SystemExit(0)


def preserve():
    print('Existing Git hook configuration preserved. See docs/feature-checks.md to integrate the check.',
          file=sys.stderr)
    raise SystemExit(0)


if subprocess.run(['git', 'config', '--get', 'core.hooksPath'],
                  stdout=subprocess.DEVNULL).returncode == 0:
    preserve()

hook = Path(subprocess.check_output(['git', 'rev-parse', '--git-path', 'hooks/commit-msg'],
                                   text=True).strip())
# The same hook directory can outlive a branch that contains this checker.
command = '''#!/bin/sh
if [ -f scripts/feature-check.py ]; then
  exec python3 scripts/feature-check.py --message "$1"
fi
if git cat-file -e HEAD:scripts/feature-check.py 2>/dev/null; then
  echo "Missing feature checker in this checkout" >&2
  exit 1
fi
'''
hook.parent.mkdir(exist_ok=True, parents=True)
try:
    with hook.open('x') as target:
        target.write(command)
except FileExistsError:
    if hook.is_symlink() or hook.read_bytes() != command.encode():
        preserve()
hook.chmod(0o755)
