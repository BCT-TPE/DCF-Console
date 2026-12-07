#!/usr/bin/env python3
"""Snap every font-size / font-weight in the site CSS onto one type scale.

Run from the repo root:  python3 tools/type-scale.py
Safe to re-run: values already written as var(--fs-*) are left alone, so after
the PM ships new CSS (release-*.css, audit-*.css) add the file to FILES and run
it again. The scale itself is defined in type-scale.css.
"""
import re, sys, pathlib

FILES = ['style.css', 'release-v39.css', 'audit-v40.css']

# px value -> token (see type-scale.css for what each step is for)
def token(px: float) -> str:
    if px <= 11:   return 'caption'   # 11
    if px < 13:    return 'small'     # 12
    if px < 14:    return 'label'     # 13
    if px < 16:    return 'body'      # 14
    if px < 18:    return 'title'     # 16
    if px < 20:    return 'h3'        # 18
    if px < 24:    return 'h2'        # 20
    if px < 28:    return 'stat'      # 24
    if px < 40:    return 'h1'        # 28
    return 'display'                  # 32

WEIGHTS = {'650': '600', '750': '700', '800': '700', '900': '700'}

size_re = re.compile(r'font-size:(\d+(?:\.\d+)?)px')
# font shorthand: font:[weight ]SIZEpx/line-height family
short_re = re.compile(r'font:((?:\d{3} )?)(\d+(?:\.\d+)?)px')
weight_re = re.compile(r'font-weight:(\d{3})')

# Spacing: every px value inside padding / margin / gap snaps to a multiple of 4
# (negative margins keep their sign; -1px/-2px border overlaps are left alone)
# (halves round up: 2->4, 6->8, 10->12, 18->20; 1px -> 0).
PAD_FILES = FILES + ['type-scale.css']
PAD_JS = ['app.js', 'workspace.js', 'contract.js', 'algorithm.js', 'release-v39.js', 'audit-v40.js']
pad_re = re.compile(r'((?<![a-z-])(?:padding|margin)(?:-[a-z-]+)?:|(?<![a-z-])(?:row-|column-|grid-)?gap:)([^;}"`\']+)')
px_re = re.compile(r'(?<![\d.])(-?)(\d+(?:\.\d+)?)px')

def snap4(m):
    sign, v = m[1], float(m[2])
    if sign and v <= 2:          # -1px / -2px border-overlap tricks stay as they are
        return m[0]
    n = int(v / 4 + 0.5) * 4
    return f'{sign}{n}px' if n else '0'

def fix_padding(s):
    count = 0
    def one(m):
        nonlocal count
        new = px_re.sub(snap4, m[2])
        if new != m[2]: count += 1
        return m[1] + new
    return pad_re.sub(one, s), count

root = pathlib.Path(__file__).resolve().parent.parent
for name in PAD_FILES + PAD_JS:
    p = root / name
    if not p.exists(): continue
    s, n = fix_padding(p.read_text())
    if n:
        p.write_text(s)
        print(f'{name}: {n} spacing declarations snapped to 4px grid')
total = 0
for name in FILES:
    p = root / name
    s = p.read_text()
    s, a = size_re.subn(lambda m: f'font-size:var(--fs-{token(float(m[1]))})', s)
    s, b = short_re.subn(lambda m: f'font:{WEIGHTS.get(m[1].strip(), m[1].strip())+" " if m[1] else ""}var(--fs-{token(float(m[2]))})', s)
    s, c = weight_re.subn(lambda m: f'font-weight:{WEIGHTS.get(m[1], m[1])}', s)
    p.write_text(s)
    total += a + b
    print(f'{name}: {a} font-size, {b} font shorthand, {c} weights checked')
print(f'done, {total} sizes on the scale')
