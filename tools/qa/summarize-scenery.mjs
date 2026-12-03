import {readFile,writeFile} from 'node:fs/promises';
const reports=await Promise.all(['off','on'].map(async mode=>JSON.parse(await readFile(`docs/evidence/scenery-${mode}.json`,'utf8'))));
const summarize=r=>{
 if(!r.pass||r.errors.length||r.legs.length!==4||r.maxSpeed<699)throw new Error('Incomplete scenery route');
 for(const leg of r.legs){const s=leg.profile.finalState.streaming;if(s.peakResidents>36||leg.profile.recoveries)throw new Error('Flight invariant failed');if(r.enabled&&(s.distant.cells!==484||s.distant.batches!==3||s.distant.hiddenCells!==s.resident))throw new Error('Distant resources or replacement drifted');}
 const frames=r.legs.map(l=>l.profile.frameIntervals),resources=r.legs.map(l=>l.profile.resources);
 return {enabled:r.enabled,seconds:r.legs.reduce((n,l)=>n+l.profile.wallSeconds,0),distanceMeters:r.legs.reduce((n,l)=>n+l.profile.distanceMeters,0),maxSpeedKmh:r.maxSpeed,
  medianMs:frames.map(f=>f.medianMs),p95Ms:frames.map(f=>f.p95Ms),worstFrameMs:Math.max(...frames.map(f=>f.maxMs)),over50ms:frames.reduce((n,f)=>n+f.over50ms,0),
  peakDrawCalls:Math.max(...resources.map(r=>r.maxDrawCalls)),peakTriangles:Math.max(...resources.map(r=>r.maxTriangles)),peakGeometries:Math.max(...resources.map(r=>r.maxGeometries)),peakTextures:Math.max(...resources.map(r=>r.maxTextures)),
  endpointResources:r.legs.map(l=>l.profile.finalState.render),heapPeakBytes:Math.max(...r.legs.map(l=>l.profile.heap.peakBytes)),heapEndBytes:r.legs.map(l=>l.profile.heap.lastBytes),
  peakResidents:r.final.streaming.peakResidents,holdFrames:r.final.streaming.holdFrames-r.start.streaming.holdFrames,rebases:r.final.streaming.rebases-r.start.streaming.rebases,recoveries:r.final.recoveries-r.start.recoveries,environment:r.legs[0].profile.environment};
};
const on=reports[1];if(!on.nightLanding?.pass)throw new Error('Night landing not verified');
for(const direction of ['oakland','sf']){
 const day=on.captures[direction+'Day'],night=on.captures[direction+'Night'];
 if(Math.hypot(...day.position.map((v,i)=>v-night.position[i]))>.01||Math.abs(day.view.yaw-night.view.yaw)>.003||Math.abs(day.view.pitch-night.view.pitch)>.003)throw new Error('Lighting views do not match');
}
const result={recordedUtc:new Date().toISOString(),pass:true,runs:reports.map(summarize),nightLanding:{pass:true,mode:on.nightLanding.state.mode,landing:on.nightLanding.state.landing},sameViewpointDayNight:true,
 notes:'Sequential production runs, two cross-bay round trips each. Calendar frozen through explicit debug UI; real controller input, no warps. Per-leg percentiles, not pooled percentiles. Geometry/texture counts are renderer resources; JS heap excludes GPU/WASM/browser memory. Other desktop workloads are uncontrolled. The off path retains the same sky and nearby loading/retention rules.'};
await writeFile('docs/evidence/scenery-comparison.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
