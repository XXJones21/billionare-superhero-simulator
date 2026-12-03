"""Deterministic local ZIP, inventory and packaged source/credit checks; never uploads."""
from pathlib import Path
import json,hashlib,zipfile,shutil
ROOT=Path(__file__).resolve().parents[1];DIST=ROOT/'dist';OUT=ROOT/'artifacts/release';OUT.mkdir(parents=True,exist_ok=True)
assert (DIST/'index.html').is_file(),'Run pnpm build first'
licenses=DIST/'licenses';licenses.mkdir(exist_ok=True)
for source,name in [(ROOT/'node_modules/three/LICENSE','three-MIT.txt'),(ROOT/'node_modules/@dimforge/rapier3d-compat/LICENSE','rapier-Apache-2.0.txt')]:
 assert source.is_file(),source
 shutil.copyfile(source,licenses/name)
(licenses/'regional-ODbL-1.0.txt').write_text('Regional derived geographic database: ODbL 1.0\nhttps://opendatacommons.org/licenses/odbl/1-0/\nCopyright OpenStreetMap contributors and Overture Maps Foundation.\nSource records also credit Microsoft ML Buildings, TomTom and USGS Lidar.\nThe full machine-readable derived database is supplied in world/bay-corridor/*.json.\nDataSF core: PDDL. USGS 3DEP: public domain. See docs/CREDITS.html and docs/MAP_DATA.md.\n',encoding='utf8')
source_dir=DIST/'geography-source';source_dir.mkdir(exist_ok=True)
for name in ['pipeline.py','regional.py','assemble_region.py','audit_region.py','render_overview.py','build_distant.py','requirements.txt']:
 shutil.copyfile(ROOT/'tools/geo'/name,source_dir/name)
for name in ['sf-sample.sources.lock.json','bay-corridor.sources.lock.json','peninsula.sources.lock.json']:
 shutil.copyfile(ROOT/'data/regions'/name,source_dir/name)
(source_dir/'README.txt').write_text('These scripts are from the original project tools/geo directory and expect its project tree. Exact cached USGS/DataSF downloads are retained by the project, not bundled here. The fully converted ODbL database is already supplied in world/bay-corridor. Source locks record retrievals, queries and checksums; MAP_DATA.md describes reproduction and coordinate schema.\n',encoding='utf8')
manifest=json.loads((DIST/'world/bay-corridor/manifest.json').read_text())
for c in manifest['chunks']:
 data=(DIST/'world/bay-corridor'/c['file']).read_bytes();assert len(data)==c['bytes'] and hashlib.sha256(data).hexdigest()==c['sha256']
assert not (DIST/'world/peninsula').exists(),'Do not ship duplicate intermediate geography'
files=sorted(p for p in DIST.rglob('*') if p.is_file() and p.name!='inventory.json')
inventory=[{'path':p.relative_to(DIST).as_posix(),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]
(DIST/'inventory.json').write_text(json.dumps(inventory,indent=2)+'\n',encoding='utf8')
files.append(DIST/'inventory.json');version=json.loads((ROOT/'package.json').read_text(encoding='utf8'))['version'];archive=OUT/f'billionaire-superhero-{version}.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for p in sorted(files):
  info=zipfile.ZipInfo(p.relative_to(DIST).as_posix(),date_time=(2026,10,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o644<<16;z.writestr(info,p.read_bytes(),compresslevel=9)
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None and 'index.html' in z.namelist()
 for r in inventory:assert hashlib.sha256(z.read(r['path'])).hexdigest()==r['sha256']
report={'archive':str(archive.relative_to(ROOT)),'zipBytes':archive.stat().st_size,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'files':len(files),'extractedBytes':sum(p.stat().st_size for p in files),'largestFileBytes':max(p.stat().st_size for p in files),'maxPathCharacters':max(len(p.relative_to(DIST).as_posix()) for p in files),'chunksVerified':len(manifest['chunks']),'published':False,'itchRequirementsChecked':'https://itch.io/docs/creators/html5 (2026-10-01)'}
report['withinDocumentedDefaultLimits']=report['files']<=1000 and report['extractedBytes']<=500_000_000 and report['largestFileBytes']<=200_000_000 and report['maxPathCharacters']<=240
(OUT/f'package-report-{version}.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8')
(OUT/'package-report.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8');print(json.dumps(report))
