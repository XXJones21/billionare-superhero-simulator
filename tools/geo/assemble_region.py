"""Combine the two pinned extracts; lock the joining DEM edge to shared samples."""
import json, shutil
from pathlib import Path
from pipeline import ROOT, encode, digest

bay=ROOT/'public/world/bay-corridor'; peninsula=ROOT/'data/processed/peninsula'
baseline=bay/'manifest-base.json'
if not baseline.exists():
 data=json.loads((bay/'manifest.json').read_text())
 if len(data['chunks'])!=162:raise ValueError('Expected original Bay baseline')
 baseline.write_bytes(encode(data))
first=json.loads(baseline.read_text());second=json.loads((peninsula/'manifest.json').read_text())
lookup={c['id']:c for c in first['chunks']}
for chunk in second['chunks']:
 path=peninsula/chunk['file'];payload=path.read_bytes()
 if digest(payload)!=chunk['sha256']:raise ValueError('Peninsula checksum mismatch')
 ix,iz=map(int,chunk['id'].split('_'))
 if iz==5 and f'{ix}_4' in lookup:
  north=lookup[f'{ix}_4'];raw=(bay/north['file']).read_bytes()
  if digest(raw)!=north['sha256']:raise ValueError('Bay edge checksum mismatch')
  data=json.loads(payload);data['terrain']['heights'][:65]=json.loads(raw)['terrain']['heights'][-65:];payload=encode(data)
  chunk={**chunk,'sha256':digest(payload),'bytes':len(payload)}
 (bay/chunk['file']).write_bytes(payload)
 # Keep a new list; do not mutate the separately reproducible peninsula snapshot.
 chunk['dataset']='peninsula'
 lookup[chunk['id']]=chunk
merged={**first,'chunks':list(lookup.values()),'bounds':{'minX':-5960,'maxX':13960,'minZ':-3960,'maxZ':27960},'destinations':first['destinations']+second['destinations'],'estate':second['estate'],'sourceSnapshots':{'bay':first['sourceSnapshot'],'peninsula':second['sourceSnapshot']},'stats':{'chunks':len(lookup),'areaKm2':484,'buildingFeatures':first['stats']['buildingFeatures']+second['stats']['buildingFeatures'],'runtimeBytes':sum(c['bytes'] for c in lookup.values())},'notes':first['notes']+['Released coverage is the union of manifest cells, not the full enclosing rectangle.','Peninsula north edge shares the exact Bay DEM samples.','Original fictional estate replaces the listed source footprints; all other geographic distances retained.']}
(bay/'manifest.json').write_bytes(encode(merged))
(ROOT/'data/regions/bay-expanded.quality.json').write_bytes(encode(merged['stats']))
print(json.dumps(merged['stats']))
