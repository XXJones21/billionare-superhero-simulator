"""Audit emitted cells, shared samples and the original estate replacement."""
import json,hashlib,math
from pathlib import Path
from shapely.geometry import Polygon
ROOT=Path(__file__).resolve().parents[2];base=ROOT/'public/world/bay-corridor';m=json.loads((base/'manifest.json').read_text());cells={};errors=[];parts=0;shared=0
for r in m['chunks']:
 raw=(base/r['file']).read_bytes()
 if len(raw)!=r['bytes'] or hashlib.sha256(raw).hexdigest()!=r['sha256']:errors.append('checksum '+r['id'])
 d=json.loads(raw);cells[r['id']]=d
 for b in d['buildings']:
  parts+=1
  if not Polygon(b['rings'][0],b['rings'][1:]).is_valid:errors.append('polygon '+r['id']+':'+b['id'])
  if not all(math.isfinite(b[v]) for v in ['base','roof']) or b['roof']<=b['base']:errors.append('height '+r['id'])
for name,d in cells.items():
 x,z=map(int,name.split('_'));h=d['terrain']['heights']
 for key,ours,theirs in [(f'{x+1}_{z}',h[64::65],lambda a:a[::65]),(f'{x}_{z+1}',h[-65:],lambda a:a[:65])]:
  if key not in cells:continue
  shared+=1
  diff=max(abs(a-b) for a,b in zip(ours,theirs(cells[key]['terrain']['heights'])))
  if diff>1e-8:errors.append({'seam':[name,key],'maxMeters':diff})
center=m['estate']['center'];heights=[]
for d in cells.values():
 cx,cz=d['center']
 for j,v in enumerate(d['terrain']['heights']):
  x=cx-500+(j%65)*15.625;z=cz-500+(j//65)*15.625
  if abs(x-center[0])<=45 and abs(z-center[2])<=35:heights.append(v)
report={'chunks':len(cells),'buildingParts':parts,'sharedEdges':shared,'estateFloor':center[1],'estateTerrainRange':[min(heights),max(heights)],'errors':errors}
(ROOT/'docs/evidence/regional-data-audit.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report));assert not errors
