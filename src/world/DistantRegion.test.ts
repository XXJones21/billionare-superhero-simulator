import {expect,it} from 'vitest';
import {Group,Vector3} from 'three';
import {DistantRegion,validateDistant,type DistantData} from './DistantRegion';
import type {RegionalManifest} from './RegionStreamer';
const manifest={chunks:[{id:'0_0',center:[500,500]},{id:'1_0',center:[1500,500]}]} as RegionalManifest;
const fixture=():DistantData=>({schemaVersion:1,gridSize:17,extent:1000,sourceManifestSha256:'test',cells:manifest.chunks.map(c=>({id:c.id,center:c.center,heights:Array(289).fill(10),buildings:[[0,10,0,30,60,30]]}))});
it('rejects missing/duplicate cells and unbounded or non-finite geometry',()=>{
  const data=fixture();expect(()=>validateDistant(data,manifest)).not.toThrow();
  data.cells[1].id='0_0';expect(()=>validateDistant(data,manifest)).toThrow();
  const broken=fixture();broken.cells[0].heights[0]=NaN;expect(()=>validateDistant(broken,manifest)).toThrow();
  const huge=fixture();huge.cells[0].buildings[0][4]=5000;expect(()=>validateDistant(huge,manifest)).toThrow();
});
it('replaces each detailed cell and restores evicted proxies without accumulating resources',()=>{
  const distant=new DistantRegion(fixture()),parent=new Group();parent.add(distant.root);
  const geometry=distant.root.children.map(o=>o.uuid);
  for(let i=0;i<100;i++){distant.update(new Map([['0_0',{}],['1_0',{}]]));expect(distant.snapshot().hiddenCells).toBe(2);distant.update(new Map([['1_0',{}]]));expect(distant.snapshot().hiddenCells).toBe(1);}
  expect(distant.root.children.map(o=>o.uuid)).toEqual(geometry);expect(distant.root.children).toHaveLength(3);
  parent.position.set(-2000,0,-3000);parent.updateMatrixWorld(true);
  expect(distant.root.getWorldPosition(new Vector3()).toArray()).toEqual([-2000,0,-3000]);
  distant.dispose();expect(parent.children).toHaveLength(0);
});
