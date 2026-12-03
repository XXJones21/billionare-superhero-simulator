"""Repeatable geometry review of the shipped SF snapshot, not a surveyed accuracy claim."""
import json
import math
from pathlib import Path
from shapely.geometry import Polygon, Point
from shapely.ops import transform
import pipeline

ROOT = pipeline.ROOT

def terrain_height(data, x, z):
    n = data['terrain']['size']; half = data['extent']/2; spacing = data['extent']/(n-1)
    cx = max(0, min(n-1, (x+half)/spacing)); rz = max(0, min(n-1, (z+half)/spacing))
    c = min(n-2, int(cx)); r = min(n-2, int(rz)); u = cx-c; v = rz-r
    h = data['terrain']['heights']; a,b,c0,d = h[r*n+c],h[r*n+c+1],h[(r+1)*n+c],h[(r+1)*n+c+1]
    return a+(b-a)*u+(c0-a)*v if u+v<=1 else d+(c0-d)*(1-u)+(b-d)*(1-v)

def audit():
    region = pipeline.read_region(ROOT/'data/regions/sf-sample.json'); pipeline.validate(region)
    data = json.loads((ROOT/'public/world/sf-sample/scene.json').read_text())
    foundations = []; highest_relief = []; pad_results = []
    forward,inverse,origin,area = pipeline.frame(region)
    raw = json.loads((ROOT/'data/raw/sf-sample/buildings.geojson').read_text())
    source_polygons = {str(f['properties']['sf16_bldgid']):transform(forward.transform,pipeline.shape(f['geometry'])).intersection(area) for f in raw['features']}
    alignment_errors = []; conversion_errors = []
    for b in data['buildings']:
        p = Polygon(b['rings'][0], b['rings'][1:]); heights = []
        projected = transform(lambda x,z:(x+origin[0],origin[1]-z),p)
        original = source_polygons[b['id'].split(':')[0]]
        # Compare to the corresponding raw part, not other disconnected pieces.
        # A courtyard centroid may lie inside another disconnected source part.
        # Match by area overlap instead of centroid distance.
        nearest = max(pipeline.polygons(original),key=lambda part:part.intersection(projected).area)
        alignment_errors.append({'id':b['id'],'meters':projected.hausdorff_distance(nearest)})
        simplified = max(pipeline.polygons(original.simplify(0.2,preserve_topology=True)),key=lambda part:part.intersection(projected).area)
        conversion_errors.append(projected.hausdorff_distance(simplified))
        for ring in [p.exterior, *p.interiors]:
            for i in range(math.ceil(ring.length)+1):
                point = ring.interpolate(min(i,ring.length)); heights.append(terrain_height(data, point.x, point.y))
        minimum, maximum = min(heights),max(heights)
        if b['base']-minimum > 0.02: foundations.append({'id':b['id'],'gapMeters':round(b['base']-minimum,3)})
        highest_relief.append({'id':b['id'],'terrainReliefMeters':round(maximum-minimum,3)})
    for pad in data['pads']:
        building = next(b for b in data['buildings'] if b['id']==pad['buildingId'])
        x,y,z = pad['center']; width,thickness,depth = pad['size']
        p = Polygon(building['rings'][0],building['rings'][1:])
        pad_results.append({'id':pad['id'],'containedWithOneMeterMargin':p.covers(pipeline.box(x-width/2-1,z-depth/2-1,x+width/2+1,z+depth/2+1)), 'undersideRoofDeltaMeters':round(y-thickness/2-building['roof'],6)})
    spear = next(b for b in data['buildings'] if b['id']=='201006.0001309:0')
    center = Polygon(spear['rings'][0],spear['rings'][1:]).centroid
    lonlat = inverse.transform(center.x+origin[0],origin[1]-center.y)
    report = {'sceneSha256':pipeline.digest(pipeline.encode(data)),
        'method':'Perimeter samples at <=1 m, including courtyard boundaries. Pad containment and source height review. Not an independent cadastral survey.',
        'buildingsChecked':len(data['buildings']), 'foundationsAboveTerrain':sorted(foundations,key=lambda b:-b['gapMeters']),
        'processedVsRawMaxHausdorffMeters':max(e['meters'] for e in alignment_errors),
        'processedVsSimplifiedSourceMaxMeters':max(conversion_errors),
        'largestAlignmentDifferences':sorted(alignment_errors,key=lambda e:-e['meters'])[:5],
        'alignmentNote':'Independent re-projection of cached source polygons, before simplification. Checks conversion drift only; the municipal source itself is not a surveyed control network.',
        'oldRoadEdgeAudit':{'baselineSceneSha256':'c9827b59334f4561f7c0e1516c636c002939bbc31ebf1de6ad13a6842a12f162','samples':41084,'absoluteOffsetOver30cm':4689,'minimumOffsetMeters':-2.885,'maximumOffsetMeters':3.13,'method':'Pre-fix full-width ribbon vertices versus DEM. New per-triangle draping has a 0.025 m visual offset, checked on every shipped road face in TypeScript tests.'},
        'largestTerrainRelief':sorted(highest_relief,key=lambda b:-b['terrainReliefMeters'])[:10], 'pads':pad_results,
        'proposedBase':{'reference':'One Market Plaza / Spear Tower','sourceBuildingId':spear['id'],'localCenter':[round(center.x,3),round(center.y,3)],'longitudeLatitude':list(lonlat),'sourceMedianHeightMeters':spear['height'],'publishedArchitecturalHeightMeters':172,'publishedHeightSource':'https://www.skyscrapercenter.com/building/spear-tower/2625','note':'Different height definitions; agreement is a gross-error check, not proof of roof shape. Fictional penthouse overlay planned for milestone 03.'}}
    output = ROOT/'docs/evidence/sf-geometry-audit.json'; output.parent.mkdir(parents=True,exist_ok=True)
    output.write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'buildings':report['buildingsChecked'],'gaps':len(foundations),'worstGaps':report['foundationsAboveTerrain'][:5],'pads':pad_results,'proposedBase':report['proposedBase']},indent=2))
    return report

if __name__=='__main__':
    report = audit()
    if report['foundationsAboveTerrain'] or any(not p['containedWithOneMeterMargin'] or abs(p['undersideRoofDeltaMeters'])>0.001 for p in report['pads']):
        raise SystemExit('Foundation/pad acceptance failed; see saved audit')
    if report['processedVsSimplifiedSourceMaxMeters']>0.001:
        raise SystemExit('Source conversion drift exceeds millimeter quantization allowance')
