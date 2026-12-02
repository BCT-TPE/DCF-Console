#!/usr/bin/env python3
"""Add the latest commit to CHANGELOG.md, under its date. Called by post-commit."""
import subprocess, sys, re
def git(*a): return subprocess.run(['git', *a], capture_output=True, text=True, check=True).stdout
path = 'CHANGELOG.md'
date = git('log', '-1', '--format=%cs').strip()
subject = git('log', '-1', '--format=%s').strip()
body = [l.strip() for l in git('log', '-1', '--format=%b').splitlines()]
body = [l for l in body if l and not re.match(r'^(Co-Authored-By|Signed-off-by):', l, re.I)]
text = open(path, encoding='utf-8').read()
if f'- {subject}\n' in text: sys.exit(0)
entry = f'- {subject}\n' + ''.join(f'  - {l.lstrip("-* ")}\n' for l in body)
marker = '<!-- entries -->\n'
if marker not in text: text = text.rstrip('\n') + '\n\n' + marker
head, rest = text.split(marker, 1)
heading = f'## {date}\n'
sub = '### Commits\n'
if rest.lstrip('\n').startswith(heading):
    rest = rest.lstrip('\n')[len(heading):].lstrip('\n')
    if rest.startswith(sub):
        rest = rest[len(sub):].lstrip('\n')
        lines = rest.split('\n')
        # keep existing commit bullets in order: new entry goes after them
        i = 0
        while i < len(lines) and (lines[i].startswith('- ') or lines[i].startswith('  ')): i += 1
        rest = sub + '\n' + '\n'.join(lines[:i]) + ('\n' if i else '') + entry + '\n' + '\n'.join(lines[i:]).lstrip('\n')
    else:
        rest = sub + '\n' + entry + '\n' + rest
    rest = heading + '\n' + rest
else:
    rest = heading + '\n' + sub + '\n' + entry + '\n' + rest.lstrip('\n')
open(path, 'w', encoding='utf-8').write(head + marker + '\n' + rest)
