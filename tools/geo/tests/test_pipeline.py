import importlib.util
import json
import tempfile
import unittest
from pathlib import Path
from pyproj import Geod

spec=importlib.util.spec_from_file_location('pipeline',Path(__file__).parents[1]/'pipeline.py')
pipeline=importlib.util.module_from_spec(spec);spec.loader.exec_module(pipeline)

class GeographicPipelineTests(unittest.TestCase):
    def test_foundations_include_terrain_dips_between_corners_and_inside(self):
        rings = [[[-20,-20],[20,-20],[20,20],[-20,20],[-20,-20]]]
        # Grid trough crosses a long wall; all four footprint corners miss it.
        heights=list(pipeline.footprint_terrain_heights(rings,100,11,lambda x,z:abs(x)-5))
        self.assertEqual(min(heights),-5)
        # Enclosed grid vertex can be lower than every perimeter point.
        heights=list(pipeline.footprint_terrain_heights(rings,100,11,lambda x,z:abs(x)+abs(z)))
        self.assertEqual(min(heights),0)
    def setUp(self): self.region=pipeline.read_region(pipeline.ROOT/'data/regions/sf-sample.json')
    def test_meter_scale_and_coordinate_roundtrip(self):
        forward,inverse,origin,area=pipeline.frame(self.region)
        self.assertAlmostEqual(area.area,4_000_000)
        lon,lat=inverse.transform(origin[0]+1000,origin[1])
        distance=Geod(ellps='WGS84').inv(*self.region['origin'],lon,lat)[2]
        self.assertLess(abs(distance-1000),1)
        self.assertLess(abs(forward.transform(lon,lat)[0]-origin[0]-1000),0.001)
    def test_unknown_license_and_unbounded_region_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            path=Path(folder)/'region.json'
            self.region['sources']['buildings']['license']='unknown'
            path.write_text(json.dumps(self.region))
            with self.assertRaisesRegex(ValueError,'license'): pipeline.read_region(path)
            self.region['sources']['buildings']['license']='PDDL';self.region['extentMeters']=100000
            path.write_text(json.dumps(self.region))
            with self.assertRaisesRegex(ValueError,'bounded'): pipeline.read_region(path)
    def test_cached_snapshot_checksum_tampering_rejected(self):
        old=pipeline.ROOT
        with tempfile.TemporaryDirectory() as folder:
            try:
                pipeline.ROOT=Path(folder);raw=pipeline.ROOT/'data/raw'/self.region['id'];raw.mkdir(parents=True)
                payload=b'original';(raw/'test.json').write_bytes(payload)
                lock={'regionSha256':pipeline.digest(pipeline.encode(self.region)),'files':{'test.json':{'sha256':pipeline.digest(payload)}}}
                (raw/'sources.lock.json').write_bytes(pipeline.encode(lock))
                pipeline.check_cache(self.region)
                (raw/'test.json').write_bytes(b'changed')
                with self.assertRaisesRegex(ValueError,'Checksum'): pipeline.check_cache(self.region)
            finally: pipeline.ROOT=old
    def test_real_snapshot_runtime_has_preserved_holes_and_no_nodata(self):
        pipeline.validate(self.region)
        data=json.loads((pipeline.ROOT/'public/world/sf-sample/scene.json').read_text())
        self.assertGreater(sum(len(b['rings'])-1 for b in data['buildings']),0)
        self.assertGreater(len(data['roads']),100)
        self.assertEqual(len({b['id'] for b in data['buildings']}),len(data['buildings']))
        self.assertTrue(any('MARKET' in r['name'] for r in data['roads']))
        for b in data['buildings']:
            polygon=pipeline.Polygon(b['rings'][0],b['rings'][1:])
            self.assertTrue(polygon.is_valid)

if __name__=='__main__': unittest.main()
