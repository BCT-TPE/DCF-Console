#!/usr/bin/env python3
"""Check that the site follows design-system/tokens.css. Run from the repo root: python3 tools/check-design-system.py

Fails when:
  1. a token is defined anywhere but design-system/tokens.css
  2. var(--name) uses a name nobody defines (names set from JS are listed in FROM_JS)
  3. a font size is written in px (signs inside fixed-size circles are listed in PX_OK)
  4. design-system/project/tokens.json misses a token, has an extra one, a different value or no purpose
dcf/ is the manager's console and is not checked.
"""
import json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
CSS = ['style.css', 'toast.css', 'dcf-shadow.css', 'audit-focus.css']
FROM_JS = {'--t', '--n', '--logo', '--ct-depth', '--wf-stale-h', '--side-edit-top'}  # plus every --eq-…
DCF_ONLY = {'--blue', '--blue-soft'}  # used by dcf/style.css, which never defines them
PX_OK = {'.notif-badge', '.bdt-del'}
strip = lambda s: re.sub(r'/\*.*?\*/', '', s, flags=re.S)
tokens = dict(re.findall(r'(--[\w-]+):\s*([^;]+);', strip((root / 'design-system/tokens.css').read_text())))
bad = []
for f in CSS:
    s = strip((root / f).read_text())
    for name in re.findall(r'[{;]\s*(--[\w-]+)\s*:', s):
        if name in tokens: bad.append(f'{f}: {name} is defined again')
        elif name not in DCF_ONLY | FROM_JS and not name.startswith('--eq-') and name != '--hero-pad-top': bad.append(f'{f}: {name} is a new name outside tokens.css')
    for name in set(re.findall(r'var\((--[\w-]+)', s)):
        if name not in tokens and name not in FROM_JS and not name.startswith('--eq-'): bad.append(f'{f}: var({name}) is not a token')
    for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', s):
        if re.search(r'font-size:\s*[\d.]+px', body) and sel.strip() not in PX_OK: bad.append(f'{f}: px font size in {sel.strip()[:70]}')
for f in root.glob('*.js'):
    for name in set(re.findall(r'var\((--[\w-]+)', f.read_text())):
        if name not in tokens and name not in FROM_JS and not name.startswith('--eq-'): bad.append(f'{f.name}: var({name}) is not a token')
listed = {}
def walk(o):
    for k, v in o.items():
        if k.startswith('--'): listed[k] = v
        elif isinstance(v, dict): walk(v)
walk(json.loads((root / 'design-system/project/tokens.json').read_text()))
for n in tokens.keys() ^ listed.keys(): bad.append(f'tokens.json: {n} is only in one of the two files')
for n in tokens.keys() & listed.keys():
    if listed[n]['value'] != tokens[n]: bad.append(f'tokens.json: {n} is {listed[n]["value"]}, tokens.css says {tokens[n]}')
    if not listed[n].get('purpose'): bad.append(f'tokens.json: {n} has no purpose')
print('\n'.join(bad) or f'OK: {len(tokens)} tokens, one definition each, {len(CSS)} CSS files checked')
sys.exit(bool(bad))
