"""Refresh the living document's plan view from the current processed sample."""
from pathlib import Path
import json
import html
root=Path(__file__).resolve().parents[2]
s=json.loads((root/'public/world/sf-sample/scene.json').read_text())
parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1050 -1050 2100 2100" role="img" aria-label="Source-derived downtown SF map, north up"><rect x="-1050" y="-1050" width="2100" height="2100" fill="#254c5e"/>']
def path(rings): return ' '.join('M'+' L'.join(f'{x},{z}' for x,z in ring)+' Z' for ring in rings)
for rings in s['land']: parts.append(f'<path d="{path(rings)}" fill="#e2dfcd" fill-rule="evenodd"/>')
for r in s['roads']:
    points=' '.join(f'{x},{z}' for x,y,z in r['points']);parts.append(f'<polyline points="{points}" fill="none" stroke="#939d94" stroke-width="7"/>')
for b in s['buildings']: parts.append(f'<path d="{path(b["rings"])}" fill="#4c6968" fill-rule="evenodd"/>')
for p in s['pads']:
    x,y,z=p['center'];parts.append(f'<circle cx="{x}" cy="{z}" r="20" fill="#dbff93" stroke="#1b333c" stroke-width="4"/><text x="{x+30}" y="{z-18}" fill="#142d37" stroke="#e2dfcd" stroke-width="5" paint-order="stroke" font-size="30" font-family="sans-serif">{html.escape(p["name"])}</text>')
parts.append('<path d="M-930 940 h500 M-930 930 v20 M-430 930 v20" stroke="#172d35" stroke-width="4"/><text x="-930" y="910" font-family="sans-serif" font-size="28" fill="#172d35">500 meters · grid north ↑</text></svg>')
(root/'docs/images/sf-source-map.svg').write_text(''.join(parts),encoding='utf-8')
