"""Bounded, cached DataSF + USGS sample importer. Runtime requires no map API."""
import argparse
import hashlib
import json
import math
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import numpy as np
import rasterio
from pyproj import Transformer
from shapely.geometry import shape, box, Polygon, MultiPolygon, Point
from shapely.ops import transform

ROOT = Path(__file__).resolve().parents[2]

def encode(data):
    return (json.dumps(data, sort_keys=True, separators=(',', ':'), allow_nan=False) + '\n').encode()

def digest(data):
    return hashlib.sha256(data).hexdigest()

def read_region(path):
    r = json.loads(Path(path).read_text(encoding='utf-8-sig'))
    lon, lat = r['origin']
    if not (-123 < lon < -121 and 37 < lat < 39 and 200 <= r['extentMeters'] <= 4000):
        raise ValueError('Invalid or unbounded SF region')
    if r['gridSize'] not in (65, 129, 257):
        raise ValueError('Unsupported terrain grid')
    if any(s['license'] != 'PDDL' for s in r['sources'].values()) or r['terrain']['license'] != 'USGS-Public-Domain':
        raise ValueError('Unknown source license')
    return r

def frame(r):
    forward = Transformer.from_crs('EPSG:4326', r['crs'], always_xy=True)
    inverse = Transformer.from_crs(r['crs'], 'EPSG:4326', always_xy=True)
    origin = forward.transform(*r['origin'])
    half = r['extentMeters'] / 2
    area = box(origin[0]-half, origin[1]-half, origin[0]+half, origin[1]+half)
    return forward, inverse, origin, area

def download(url, remaining):
    req = Request(url, headers={'User-Agent':'BillionaireSuperheroSim-GeoPrototype/0.3'})
    with urlopen(req, timeout=90) as response:
        data = response.read(remaining + 1)
    if len(data) > remaining:
        raise ValueError('Region download budget exceeded')
    return data

def paths(r):
    return ROOT / 'data/raw' / r['id'], ROOT / 'public/world' / r['id']

def check_cache(r):
    raw, _ = paths(r)
    lock = json.loads((raw / 'sources.lock.json').read_text())
    if lock['regionSha256'] != digest(encode(r)):
        raise ValueError('Region settings differ from the cached snapshot')
    for name, record in lock['files'].items():
        if digest((raw / name).read_bytes()) != record['sha256']:
            raise ValueError('Checksum mismatch: ' + name)
    return lock

def fetch(r):
    raw, _ = paths(r)
    if (raw / 'sources.lock.json').exists():
        check_cache(r)
        print('Verified existing immutable local snapshot; no network requests')
        return
    raw.mkdir(parents=True, exist_ok=True)
    forward, inverse, origin, area = frame(r)
    west, south, east, north = transform(inverse.transform, area).bounds
    wkt = f'POLYGON(({west} {south},{east} {south},{east} {north},{west} {north},{west} {south}))'
    lock = {'regionSha256':digest(encode(r)), 'retrievedUtc':datetime.now(timezone.utc).isoformat(), 'files':{}, 'sources':{}, 'geographicBounds':[west,south,east,north]}
    total = 0
    def save(name, url):
        nonlocal total
        data = download(url, r['maxDownloadBytes'] - total)
        total += len(data)
        (raw / name).write_bytes(data)
        lock['files'][name] = {'url':url, 'bytes':len(data), 'sha256':digest(data)}
        return data
    for layer, source in r['sources'].items():
        meta = json.loads(save(layer+'-metadata.json', f"https://data.sfgov.org/api/views/{source['dataset']}.json"))
        if meta.get('licenseId') != source['license']:
            raise ValueError('Source license changed: ' + layer)
        where = f"intersects({source['geometry']}, '{wkt}')"
        if source.get('filter'):
            where += ' AND ' + source['filter']
        url = f"https://data.sfgov.org/resource/{source['dataset']}.geojson?" + urlencode({'$where':where,'$limit':r['maxFeatures']})
        data = json.loads(save(layer+'.geojson', url))
        count = len(data.get('features', []))
        if count == 0 or count >= r['maxFeatures']:
            raise ValueError('Empty or truncated required layer: ' + layer)
        lock['sources'][layer] = {'dataset':source['dataset'],'rowsUpdatedAt':meta.get('rowsUpdatedAt'),'license':source['license'],'features':count}
        print(layer, count, 'features', flush=True)
    service = r['terrain']['url']
    metadata = json.loads(save('terrain-metadata.json', service+'?f=json'))
    lock['sources']['terrain'] = {'description':metadata.get('description'),'credit':metadata.get('copyrightText'),'license':r['terrain']['license']}
    spacing = r['extentMeters'] / (r['gridSize']-1)
    half = r['extentMeters']/2 + spacing/2
    bbox = [origin[0]-half,origin[1]-half,origin[0]+half,origin[1]+half]
    query = {'f':'image','bbox':','.join(map(str,bbox)),'bboxSR':32610,'imageSR':32610,'size':f"{r['gridSize']},{r['gridSize']}",'format':'tiff','pixelType':'F32','interpolation':'RSP_BilinearInterpolation','renderingRule':json.dumps({'rasterFunction':'None'})}
    save('terrain.tif',service+'/exportImage?'+urlencode(query))
    with rasterio.open(raw/'terrain.tif') as ds:
        if ds.count != 1 or ds.crs.to_epsg() != 32610:
            raise ValueError('Elevation response is not the requested single-band UTM DEM')
    (raw/'sources.lock.json').write_bytes(encode(lock))
    (ROOT/'data/regions'/f"{r['id']}.sources.lock.json").write_bytes(encode(lock))
    print('Snapshot pinned:',total,'bytes')

def polygons(geometry):
    if isinstance(geometry, Polygon): return [geometry]
    if isinstance(geometry, MultiPolygon): return list(geometry.geoms)
    return [part for g in getattr(geometry,'geoms',[]) for part in polygons(g)]

def footprint_terrain_heights(rings, extent, size, sample):
    """Exact extrema candidates of the piecewise-linear DEM within a footprint.

    Include perimeter/grid-edge intersections and enclosed grid vertices; corner
    sampling alone misses dips on long walls and across courtyards.
    """
    spacing = extent/(size-1); half = extent/2
    for ring in rings:
        for a,b in zip(ring,ring[1:]):
            fractions = {0.0,1.0}
            for start,end,offset in ((a[0],b[0],half),(a[1],b[1],half),(sum(a),sum(b),extent)):
                if abs(end-start)<1e-10: continue
                low,high = sorted((start+offset,end+offset))
                for index in range(math.ceil(low/spacing),math.floor(high/spacing)+1):
                    fraction = (index*spacing-offset-start)/(end-start)
                    if 0<fraction<1: fractions.add(fraction)
            for t in fractions: yield sample(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
    polygon = Polygon(rings[0],rings[1:]); x0,z0,x1,z1 = polygon.bounds
    for row in range(math.ceil((z0+half)/spacing),math.floor((z1+half)/spacing)+1):
        for col in range(math.ceil((x0+half)/spacing),math.floor((x1+half)/spacing)+1):
            x,z = col*spacing-half,row*spacing-half
            if polygon.covers(Point(x,z)): yield sample(x,z)

def build(r):
    lock = check_cache(r)
    raw, out = paths(r)
    out.mkdir(parents=True, exist_ok=True)
    forward, inverse, origin, area = frame(r)
    def local(ring):
        return [[round(x-origin[0],3),round(origin[1]-y,3)] for x,y in ring.coords]
    def load(layer): return json.loads((raw/(layer+'.geojson')).read_text())['features']
    land = []
    for feature in load('land'):
        geo = transform(forward.transform, shape(feature['geometry'])).intersection(area)
        land += polygons(geo)
    if not land: raise ValueError('No land polygon in sample')
    def on_land(x,y): return any(p.covers(Point(x,y)) for p in land)
    n=r['gridSize']; extent=r['extentMeters']; half=extent/2; spacing=extent/(n-1)
    with rasterio.open(raw/'terrain.tif') as ds:
        values=ds.read(1,masked=True)
        if values.shape != (n,n): raise ValueError('Wrong DEM shape')
        expected=(origin[0]-half,origin[1]+half)
        if math.dist(ds.xy(0,0),expected)>0.1: raise ValueError('DEM pixel centers do not match terrain vertices')
        elevations=[]; sea_samples=0
        for row in range(n):
            for col in range(n):
                v=values[row,col]; x=origin[0]-half+col*spacing; y=origin[1]+half-row*spacing
                if not on_land(x,y):
                    v=-3.0; sea_samples+=1  # Explicit simplified seabed; not surveyed bathymetry.
                elif np.ma.is_masked(v) or not np.isfinite(v) or not -10<float(v)<500:
                    raise ValueError('Nodata/invalid elevation on land')
                elevations.append(round(float(v),3))
    def terrain_at(x,z):
        cx=max(0,min(n-1,(x+half)/spacing)); rz=max(0,min(n-1,(z+half)/spacing))
        c=min(n-2,int(cx)); row=min(n-2,int(rz)); u=cx-c; v=rz-row
        a=elevations[row*n+c]; b=elevations[row*n+c+1]; c0=elevations[(row+1)*n+c]; d=elevations[(row+1)*n+c+1]
        return a+(b-a)*u+(c0-a)*v if u+v<=1 else d+(c0-d)*(1-u)+(b-d)*(1-v)
    buildings=[]; seen=set(); rejected={}; estimates=0; holes=0
    def reject(reason): rejected[reason]=rejected.get(reason,0)+1
    for feature in load('buildings'):
        prop=feature['properties']; id=str(prop['sf16_bldgid'])
        if id in seen: reject('duplicate-id'); continue
        seen.add(id)
        geo=transform(forward.transform,shape(feature['geometry']))
        if not geo.is_valid: reject('invalid-geometry'); continue
        try: height=float(prop.get('hgt_median_m') or 0)
        except (ValueError,TypeError): height=0
        estimated=not 2<=height<=400
        if estimated: height=12; estimates+=1
        for part, polygon in enumerate(polygons(geo.intersection(area).simplify(0.2,preserve_topology=True))):
            if polygon.area<8: reject('tiny-part'); continue
            rings=[local(polygon.exterior)]+[local(h) for h in polygon.interiors]
            if not Polygon(rings[0],rings[1:]).is_valid:
                reject('invalid-after-millimeter-rounding'); continue
            holes+=len(rings)-1
            heights=list(footprint_terrain_heights(rings,extent,n,terrain_at))
            base=min(heights)-0.4; roof=max(heights)+height
            buildings.append({'id':id+':'+str(part),'rings':rings,'base':round(base,3),'roof':round(roof,3),'heightSource':'fallback-12m' if estimated else 'DataSF-hgt_median_m','height':round(height,3)})
    roads=[]; elevated=0
    for feature in load('roads'):
        prop=feature['properties']; geo=transform(forward.transform,shape(feature['geometry'])).intersection(area)
        # Limit road ribbons to surface-street categories; other categories need a separate deck audit.
        layer=str(prop.get('layer') or '').upper()
        if layer not in ('STREETS','STREETS_PEDESTRI','PRIVATE'):
            elevated+=1; continue
        lines=[geo] if geo.geom_type=='LineString' else list(getattr(geo,'geoms',[]))
        for line in lines:
            if line.geom_type!='LineString' or line.is_empty or line.length < 0.1: continue
            points=[]
            for i in range(max(2,math.ceil(line.length/8)+1)):
                p=line.interpolate(i/(max(2,math.ceil(line.length/8)+1)-1),normalized=True)
                x=p.x-origin[0];z=origin[1]-p.y
                points.append([round(x,3),round(terrain_at(x,z)+0.12,3),round(z,3)])
            roads.append({'id':str(prop['cnn']),'name':prop.get('streetname',''),'points':points})
    if not buildings or not roads: raise ValueError('Required runtime vector layer empty')
    scene={'schemaVersion':1,'id':r['id'],'origin':r['origin'],'utmOrigin':origin,'crs':r['crs'],'extent':extent,'terrain':{'size':n,'heights':elevations},'land':[[local(p.exterior)]+[local(h) for h in p.interiors] for p in land],'buildings':buildings,'roads':roads}
    candidates=[]
    for b in buildings:
        polygon=Polygon(b['rings'][0],b['rings'][1:]); c=polygon.centroid
        if abs(c.x)<800 and abs(c.y)<800 and b['height']>20 and polygon.covers(box(c.x-8,c.y-8,c.x+8,c.y+8)):
            candidates.append((b,c))
    if len(candidates)<2: raise ValueError('No verified roof space for authored survey pads')
    home, hc=min(candidates,key=lambda bc: math.hypot(bc[1].x,bc[1].y-250)+abs(bc[0]['height']-65)*2)
    target, tc=min((bc for bc in candidates if 350<bc[1].distance(hc)<800),key=lambda bc: abs(bc[1].distance(hc)-550)+abs(bc[0]['height']-100))
    scene['pads']=[{'id':'survey-home','name':'Survey launch roof','buildingId':home['id'],'center':[round(hc.x,3),home['roof']+0.2,round(hc.y,3)],'size':[12,0.4,12]}, {'id':'survey-target','name':'Survey landing roof','buildingId':target['id'],'center':[round(tc.x,3),target['roof']+0.2,round(tc.y,3)],'size':[12,0.4,12]}]
    payload=encode(scene); (out/'scene.json').write_bytes(payload)
    report={'buildings':len(buildings),'roads':len(roads),'estimatedBuildingHeights':estimates,'holesPreserved':holes,'rejected':rejected,'excludedRoadCategoryFeatures':elevated,'terrainSamples':n*n,'syntheticSeabedSamples':sea_samples,'landElevationRange':[min(h for h in elevations if h>-3),max(elevations)],'runtimeBytes':len(payload)}
    manifest={'schemaVersion':1,'id':r['id'],'scene':'scene.json','sha256':digest(payload),'stats':report,'sourceSnapshot':lock,'notes':r['notes']}
    (out/'manifest.json').write_bytes(encode(manifest)); (ROOT/'data/regions'/f"{r['id']}.quality.json").write_bytes(encode(report))
    print(json.dumps(report,indent=2))

def validate(r):
    check_cache(r); _,out=paths(r)
    manifest=json.loads((out/'manifest.json').read_text()); payload=(out/'scene.json').read_bytes()
    if digest(payload)!=manifest['sha256']: raise ValueError('Runtime checksum mismatch')
    scene=json.loads(payload); n=scene['terrain']['size']
    if len(scene['terrain']['heights'])!=n*n or not all(math.isfinite(v) for v in scene['terrain']['heights']): raise ValueError('Invalid terrain')
    ids=set()
    for b in scene['buildings']:
        if b['id'] in ids or b['roof']<=b['base']: raise ValueError('Invalid/duplicate building')
        ids.add(b['id'])
        if not Polygon(b['rings'][0],b['rings'][1:]).is_valid: raise ValueError('Invalid runtime polygon')
        for ring in b['rings']:
            if len(ring)<4 or ring[0]!=ring[-1]: raise ValueError('Open/invalid ring')
    print('Validated cached sources, projected geometry, terrain and runtime checksum')

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('command',choices=['fetch','build','validate']);parser.add_argument('--region',default=str(ROOT/'data/regions/sf-sample.json'))
    args=parser.parse_args()
    try: globals()[args.command](read_region(args.region))
    except Exception as error: parser.exit(1,str(error)+'\n')
