import json,html
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2];base=ROOT/'public/world/bay-corridor';m=json.loads((base/'manifest.json').read_text());scale=.023
px=lambda x:45+(x+6000)*scale
py=lambda z:45+(z+4000)*scale
svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 610 850" role="img"><title>Released Bay Area prototype coverage, projected meters</title><rect width="610" height="850" fill="#102c33"/>']
for c in m['chunks']:
 d=json.loads((base/c['file']).read_text());cx,cz=d['center'];svg.append(f'<rect x="{px(cx-500):.2f}" y="{py(cz-500):.2f}" width="23" height="23" fill="#306576" stroke="#71a09f" stroke-opacity=".17" stroke-width=".4"/>')
 for polygon in d['land']:
  path=' '.join('M'+' L'.join(f'{px(x+cx):.2f},{py(z+cz):.2f}' for x,z in ring)+'Z' for ring in polygon)
  svg.append(f'<path d="{path}" fill="#81998a" fill-rule="evenodd"/>')
def marker(name,p,dx=8,dy=-6):
 x,z=p[0],p[2];svg.append(f'<circle cx="{px(x)}" cy="{py(z)}" r="3" fill="#e5efba"/><text x="{px(x)+dx}" y="{py(z)+dy}" fill="#f3f2d8" font-family="sans-serif" font-size="10">{html.escape(name)}</text>')
for d in m['destinations']:
 if d['id'] in ['downtown-oakland','mission','north-beach']:marker(d['name'],d['position'])
company=m['destinations'][0]['position'];home=m['estate']['center'];svg.append(f'<path d="M{px(home[0])},{py(home[2])} L{px(company[0])},{py(company[2])}" stroke="#e5c78d" stroke-width="2" stroke-dasharray="5 4" fill="none"/>');marker('Foundry / company',company,10,13);marker('Fictional hillside estate',home)
svg+=['<g fill="#d6e5cf" font-family="sans-serif"><text x="45" y="25" font-size="13">484 km² / SF • OAKLAND • PENINSULA</text><text x="455" y="425" font-size="12">N ↑</text><text x="410" y="450" font-size="10">Projected grid north</text><text x="410" y="480" font-size="10">Gold: home/company route</text><text x="410" y="500" font-size="10">1 km cells · real scale</text><text x="45" y="818" font-size="10">© OSM contributors / Overture • DataSF • USGS</text><text x="45" y="838" font-size="10">Source land polygons. No bridge decks; not a navigation map.</text></g>',f'<path d="M410 530 h115" stroke="#e5efba" stroke-width="3"/><text x="410" y="551" fill="#e5efba" font-family="sans-serif" font-size="10">5 km</text>','</svg>']
(ROOT/'docs/images/regional-coverage.svg').write_text(''.join(svg),encoding='utf8')
