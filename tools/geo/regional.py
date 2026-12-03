"""Pinned, bounded Bay corridor snapshot and offline one-kilometer chunk exporter."""
import argparse, json, math, hashlib
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlencode
from urllib.request import urlopen, Request
import numpy as np
import rasterio
from shapely import from_wkb
from shapely.geometry import shape, mapping, box, Polygon, Point
from shapely.ops import transform, unary_union
from shapely.strtree import STRtree
from pyproj import Transformer
from pipeline import encode, digest, polygons, footprint_terrain_heights

ROOT=Path(__file__).resolve().parents[2]
RAW=ROOT/'data/raw/bay-corridor'; OUT=ROOT/'public/world/bay-corridor'
RELEASE='2026-09-23.1'
BOUNDS=(-4000,-4000,14000,5000) # x west/east, z north/south from existing SF origin
FWD=Transformer.from_crs(4326,32610,always_xy=True); INV=Transformer.from_crs(32610,4326,always_xy=True)
ORIGIN=FWD.transform(-122.402,37.792)
AREA=box(ORIGIN[0]+BOUNDS[0],ORIGIN[1]-BOUNDS[3],ORIGIN[0]+BOUNDS[2],ORIGIN[1]-BOUNDS[1])
GEO_BOUNDS=transform(INV.transform,AREA).bounds
SPACING=15.625

def configure(name):
 global RAW,OUT,BOUNDS,AREA,GEO_BOUNDS
 if name=='peninsula':
  RAW=ROOT/'data/raw/peninsula';OUT=ROOT/'data/processed/peninsula';BOUNDS=(-6000,5000,8000,28000)
  AREA=box(ORIGIN[0]+BOUNDS[0],ORIGIN[1]-BOUNDS[3],ORIGIN[0]+BOUNDS[2],ORIGIN[1]-BOUNDS[1]);GEO_BOUNDS=transform(INV.transform,AREA).bounds

def fetch():
 from overturemaps.core import record_batch_reader
 RAW.mkdir(parents=True,exist_ok=True)
 lock={'release':RELEASE,'bbox':GEO_BOUNDS,'bounds':BOUNDS,'origin':ORIGIN,'retrievedUtc':datetime.now(timezone.utc).isoformat(),'files':{},'licenses':{'Overture':'ODbL-1.0','USGS':'Public domain'}}
 if (RAW/'sources.lock.json').exists():
  verify();print('Verified pinned regional cache');return
 # Each file is a bounded extraction with source IDs/properties and clipped geometry.
 for kind in ['building','segment','water']:
  path=RAW/(kind+'.geojsonl')
  if not path.exists():
   reader=record_batch_reader(kind,GEO_BOUNDS,RELEASE,connect_timeout=20,request_timeout=90,stac=True)
   if reader is None:raise ValueError('No regional data: '+kind)
   count=0;total=0;clip=box(*GEO_BOUNDS);tmp=path.with_suffix('.partial')
   with tmp.open('wb') as stream:
    for batch in reader:
     for record in batch.to_pylist():
      g=from_wkb(record['geometry'])
      if not g.is_valid: g=g.buffer(0) if kind!='segment' else g
      g=g.intersection(clip)
      if g.is_empty:continue
      fields=['id','height','num_floors','class','subtype','names','sources','level','level_rules','road_flags','is_bridge','is_tunnel']
      payload=encode({'type':'Feature','geometry':mapping(g),'properties':{k:record[k] for k in fields if k in record}})
      count+=1;total+=len(payload)
      if count>200000 or total>180_000_000:raise ValueError('Bounded extraction budget exceeded')
      stream.write(payload)
   tmp.replace(path);print(kind,count,total,flush=True)
  payload=path.read_bytes();lock['files'][path.name]={'sha256':digest(payload),'bytes':len(payload),'query':{'type':kind,'release':RELEASE,'bbox':GEO_BOUNDS,'clip':'bbox'},'features':payload.count(b'\n')}
 service='https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer'
 size=(int((BOUNDS[2]-BOUNDS[0])/SPACING)+1,int((BOUNDS[3]-BOUNDS[1])/SPACING)+1)
 bbox=[AREA.bounds[0]-SPACING/2,AREA.bounds[1]-SPACING/2,AREA.bounds[2]+SPACING/2,AREA.bounds[3]+SPACING/2]
 query={'f':'image','bbox':','.join(map(str,bbox)),'bboxSR':32610,'imageSR':32610,'size':f'{size[0]},{size[1]}','format':'tiff','pixelType':'F32','interpolation':'RSP_BilinearInterpolation','renderingRule':json.dumps({'rasterFunction':'None'})}
 for name,url in [('terrain-metadata.json',service+'?f=json'),('terrain.tif',service+'/exportImage?'+urlencode(query))]:
  path=RAW/name
  if not path.exists():
   with urlopen(Request(url,headers={'User-Agent':'BillionaireSuperheroSim/0.5'}),timeout=120) as response:payload=response.read(40_000_001)
   if len(payload)>40_000_000:raise ValueError('DEM budget exceeded')
   path.write_bytes(payload)
  payload=path.read_bytes();lock['files'][name]={'url':url,'bytes':len(payload),'sha256':digest(payload)}
 (RAW/'sources.lock.json').write_bytes(encode(lock));(ROOT/'data/regions'/f'{RAW.name}.sources.lock.json').write_bytes(encode(lock))
 print('Regional snapshot pinned',flush=True)

def verify():
 lock=json.loads((RAW/'sources.lock.json').read_text())
 if lock['release']!=RELEASE or tuple(lock['bounds'])!=BOUNDS:raise ValueError('Snapshot configuration differs')
 for name,record in lock['files'].items():
  if digest((RAW/name).read_bytes())!=record['sha256']:raise ValueError('Checksum mismatch: '+name)
 return lock

def build():
 lock=verify();OUT.mkdir(parents=True,exist_ok=True)
 sf=json.loads((ROOT/'public/world/sf-sample/scene.json').read_text())
 core=box(-1000,-1000,1000,1000)
 has_core=box(*BOUNDS).covers(core)
 def project(geom):return transform(lambda x,y,z=None:(np.asarray(x)-ORIGIN[0],ORIGIN[1]-np.asarray(y)),transform(FWD.transform,geom))
 def features(kind):
  with (RAW/(kind+'.geojsonl')).open() as stream:
   for line in stream:
    f=json.loads(line);yield f['properties'],project(shape(f['geometry']))
 region=box(*BOUNDS)
 waters=[g for p,g in features('water') if g.geom_type in ['Polygon','MultiPolygon']]
 water=unary_union(waters).intersection(region)
 land=region.difference(water)
 if has_core:land=land.difference(core).union(unary_union([Polygon(p[0],p[1:]) for p in sf['land']]))
 with rasterio.open(RAW/'terrain.tif') as ds:
  heights=ds.read(1,masked=True);expected=(ORIGIN[0]+BOUNDS[0],ORIGIN[1]-BOUNDS[1])
  if ds.crs.to_epsg()!=32610 or math.dist(ds.xy(0,0),expected)>.1:raise ValueError('DEM registration mismatch')
 nrows,ncols=heights.shape
 expected=(int((BOUNDS[3]-BOUNDS[1])/SPACING)+1,int((BOUNDS[2]-BOUNDS[0])/SPACING)+1)
 if heights.shape!=expected:raise ValueError('DEM dimensions mismatch')
 from shapely import contains_xy
 xx,zz=np.meshgrid(BOUNDS[0]+np.arange(ncols)*SPACING,BOUNDS[1]+np.arange(nrows)*SPACING)
 landmask=contains_xy(land,xx,zz)
 invalid=np.ma.getmaskarray(heights)|~np.isfinite(heights.data)
 if np.any(invalid&landmask):raise ValueError('Nodata on regional land')
 elev=np.where(landmask,heights.data,-3.0).round(3)
 # Preserve the accepted SF terrain exactly, including boundary vertices.
 c0=int((-1000-BOUNDS[0])/SPACING);r0=int((-1000-BOUNDS[1])/SPACING)
 if has_core:elev[r0:r0+129,c0:c0+129]=np.array(sf['terrain']['heights']).reshape(129,129)
 def terrain(x,z):
  cx=max(0,min(ncols-1,(x-BOUNDS[0])/SPACING));rz=max(0,min(nrows-1,(z-BOUNDS[1])/SPACING));c=min(ncols-2,int(cx));r=min(nrows-2,int(rz));u=cx-c;v=rz-r
  a,b,c1,d=elev[r,c],elev[r,c+1],elev[r+1,c],elev[r+1,c+1]
  return float(a+(b-a)*u+(c1-a)*v if u+v<=1 else d+(c1-d)*(1-u)+(b-d)*(1-v))
 buildings=[];geometries=[];estimated=0;rejected=0
 estate_plot=box(2955,24465,3045,24535) if not has_core else None
 removed=[]
 for b in (sf['buildings'] if has_core else []):
  geometries.append(Polygon(b['rings'][0],b['rings'][1:]));buildings.append({**b,'id':'sf:'+b['id']})
 for p,g in features('building'):
  # Existing municipal core remains authoritative; clip neighboring Overture features to its edge.
  g=g.intersection(region).difference(core).simplify(.25,preserve_topology=True)
  if estate_plot is not None and g.intersects(estate_plot):removed.append(p['id']);continue
  height=p.get('height');source='Overture-height'
  if not isinstance(height,(float,int)) or not 2<=height<=500:
   floors=p.get('num_floors');height=floors*3.3 if isinstance(floors,(float,int)) and 1<=floors<=100 else 12
   source='estimated-floors-3.3m' if floors else 'fallback-12m';estimated+=1
  for i,poly in enumerate(polygons(g)):
   if poly.area<8 or not poly.is_valid:rejected+=1;continue
   rings=[list(poly.exterior.coords)]+[list(h.coords) for h in poly.interiors]
   # Shared-grid extrema including interior vertices; use translated square indexing per footprint.
   samples=[terrain(x,z) for ring in rings for x,z in ring]
   xmin,zmin,xmax,zmax=poly.bounds
   for z in np.arange(math.ceil(zmin/SPACING)*SPACING,zmax+1e-6,SPACING):
    for x in np.arange(math.ceil(xmin/SPACING)*SPACING,xmax+1e-6,SPACING):
     if poly.covers(Point(x,z)):samples.append(terrain(x,z))
   # Include triangle/grid crossing extrema along all edges.
   for ring in rings:
    for a,b in zip(ring,ring[1:]):
     for start,end in [(a[0],b[0]),(a[1],b[1]),(sum(a),sum(b))]:
      if abs(end-start)<1e-9:continue
      for index in range(math.ceil(min(start,end)/SPACING),math.floor(max(start,end)/SPACING)+1):
       t=(index*SPACING-start)/(end-start)
       if 0<t<1:samples.append(terrain(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))
   geometries.append(poly);buildings.append({'id':p['id']+':'+str(i),'base':round(min(samples)-.4,3),'roof':round(max(samples)+height,3),'height':round(height,3),'heightSource':source})
 print('Regional buildings',len(buildings),'estimates',estimated,flush=True)
 tree=STRtree(geometries)
 roads=[];road_geoms=[];excluded=0
 from shapely.geometry import LineString
 for r in (sf['roads'] if has_core else []):roads.append(r);road_geoms.append(LineString([(p[0],p[2]) for p in r['points']]))
 for p,g in features('segment'):
  if p.get('subtype')!='road':continue
  flags=str(p.get('road_flags') or [])
  if p.get('class') in ['motorway','trunk'] or 'bridge' in flags or 'tunnel' in flags or any(v.get('value',0)!=0 for v in (p.get('level_rules') or [])):
   excluded+=1;continue
  g=g.intersection(region).difference(core)
  parts=[g] if g.geom_type=='LineString' else getattr(g,'geoms',[])
  for part in parts:
   if part.geom_type!='LineString' or part.length<1:continue
   roads.append({'id':p['id'],'name':(p.get('names') or {}).get('primary','')});road_geoms.append(part)
 roadtree=STRtree(road_geoms)
 def rings(poly,cx,cz):return [[[round(x-cx,3),round(z-cz,3)] for x,z in ring.coords] for ring in [poly.exterior,*poly.interiors]]
 destinations=[{'id':'foundry','name':'Foundry Tower','position':[658.604+17*math.cos(-.7720176206420798),170.638,-148.588-17*math.sin(-.7720176206420798)]}] if has_core else []
 estate=None
 if estate_plot is not None:
  floor=round(max(terrain(x,z) for x in np.arange(2955,3046,5) for z in np.arange(24465,24536,5))+1,3)
  estate={'center':[3000,floor,24500],'size':[90,70],'removedBuildingIds':removed,'description':'Original fictional Hillsborough-area estate; not a real household/interior.'}
  destinations.append({'id':'estate','name':'Hillside estate','position':[3030,floor+.93,24500]})
 sites=[('North Beach',-122.409,37.8005),('Chinatown',-122.4073,37.7941),('SoMa',-122.4057,37.7785),('Mission',-122.418,37.7599),('West Oakland',-122.294,37.807),('Downtown Oakland',-122.271,37.8044),('Jack London Square',-122.2787,37.7946)] if has_core else [('South San Francisco',-122.408,37.654),('Burlingame',-122.345,37.584)]
 for name,lon,lat in sites:
  x,y=FWD.transform(lon,lat);x-=ORIGIN[0];z=ORIGIN[1]-y
  nearby=[(i,geometries[i]) for i in tree.query(box(x-600,z-600,x+600,z+600)) if geometries[i].covers(geometries[i].centroid.buffer(9))]
  if not nearby:raise ValueError('No rooftop destination near '+name)
  i,g=min(nearby,key=lambda pair:pair[1].centroid.distance(Point(x,z)))
  destinations.append({'id':name.lower().replace(' ','-'),'name':name+' survey roof','position':[round(g.centroid.x,3),round(buildings[i]['roof']+1.14,3),round(g.centroid.y,3)],'buildingId':buildings[i]['id'],'authored':True})
 chunks=[]
 for iz in range(BOUNDS[1]//1000,BOUNDS[3]//1000):
  for ix in range(BOUNDS[0]//1000,BOUNDS[2]//1000):
   x,z=ix*1000,iz*1000;cx,cz=x+500,z+500;tile=box(x,z,x+1000,z+1000)
   bb=[]
   for index in tree.query(tile):
    for part in polygons(geometries[index].intersection(tile)):
     if part.area<.1:continue
     rr=rings(part,cx,cz)
     if not Polygon(rr[0],rr[1:]).is_valid:rejected+=1;continue
     bb.append({**buildings[index],'rings':rr})
   rr=[]
   for index in roadtree.query(tile):
    clipped=road_geoms[index].intersection(tile);parts=[clipped] if clipped.geom_type=='LineString' else getattr(clipped,'geoms',[])
    for part in parts:
     if part.geom_type!='LineString' or part.length<.1:continue
     points=[]
     for i in range(max(2,math.ceil(part.length/8)+1)):
      point=part.interpolate(i/(max(2,math.ceil(part.length/8)+1)-1),normalized=True);points.append([round(point.x-cx,3),round(terrain(point.x,point.y)+.12,3),round(point.y-cz,3)])
     rr.append({'id':roads[index]['id'],'name':roads[index]['name'],'points':points})
   row=int((z-BOUNDS[1])/SPACING);col=int((x-BOUNDS[0])/SPACING)
   pads=[{'id':d['id'],'name':d['name'],'center':[round(d['position'][0]-cx,3),round(d['position'][1]-1.12,3),round(d['position'][2]-cz,3)],'size':[12,.4,12]} for d in destinations if d.get('authored') and x<=d['position'][0]<x+1000 and z<=d['position'][2]<z+1000]
   data={'schemaVersion':2,'id':f'{ix}_{iz}','extent':1000,'center':[cx,cz],'terrain':{'size':65,'heights':elev[row:row+65,col:col+65].flatten().tolist()},'land':[rings(p,cx,cz) for p in polygons(land.intersection(tile))],'buildings':bb,'roads':rr,'pads':pads}
   payload=encode(data);filename=data['id']+'.json';(OUT/filename).write_bytes(payload)
   chunks.append({'id':data['id'],'file':filename,'center':[cx,cz],'sha256':digest(payload),'bytes':len(payload),'buildings':len(bb)})
 manifest={'schemaVersion':2,'id':'bay-corridor','chunkMeters':1000,'origin':[-122.402,37.792],'utmOrigin':ORIGIN,'bounds':{'minX':BOUNDS[0]+40,'minZ':BOUNDS[1]+40,'maxX':BOUNDS[2]-40,'maxZ':BOUNDS[3]-40},'chunks':chunks,'destinations':destinations,'sourceSnapshot':lock,'stats':{'chunks':len(chunks),'areaKm2':162,'buildingFeatures':len(buildings),'estimatedHeights':estimated,'rejectedParts':rejected,'excludedRoads':excluded,'runtimeBytes':sum(c['bytes'] for c in chunks)},'notes':['ODbL-1.0 regional derived geographic database; source credits in docs/MAP_DATA.md.','DataSF core preserved, Overture outside core. Building height estimates explicitly labeled.','USGS 15.625 m shared DEM. Water uses Overture polygons, except accepted municipal core shoreline.','No bridge/tunnel decks, no present-day completeness claim. Survey roof pads are authored.']}
 manifest['id']=RAW.name;manifest['stats']['areaKm2']=(BOUNDS[2]-BOUNDS[0])*(BOUNDS[3]-BOUNDS[1])/1e6
 if estate:manifest['estate']=estate
 (OUT/'manifest.json').write_bytes(encode(manifest));(OUT/'manifest-base.json').write_bytes(encode(manifest));print(json.dumps(manifest['stats']),flush=True)

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('command',choices=['fetch','build','verify']);p.add_argument('--region',choices=['bay-corridor','peninsula'],default='bay-corridor');args=p.parse_args();configure(args.region);globals()[args.command]()
