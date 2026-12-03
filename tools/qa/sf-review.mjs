import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

// Repeated real-controller flights driven only by input events. No teleports,
// physics shortcuts, or forced GC. Run against Vite or a built preview URL.
const base = process.env.SF_REVIEW_URL ?? 'http://127.0.0.1:5173';
const captureOnly = process.env.SF_REVIEW_CAPTURE === '1';
const cycles = captureOnly ? 1 : Number(process.env.SF_REVIEW_CYCLES ?? 3);
if (!Number.isInteger(cycles) || cycles < 1 || cycles > 5) throw new Error('SF_REVIEW_CYCLES must be between 1 and 5');
const browser = await chromium.launch({ channel:'msedge', headless:true, args:['--enable-precise-memory-info'] });
const page = await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
const errors=[],remote=[],failures=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('request',req=>{if(!req.url().startsWith(new URL(base).origin)&&!req.url().startsWith('data:'))remote.push(req.url());});
page.on('requestfailed',req=>failures.push(req.url()));
page.on('console',message=>{if(message.text().startsWith('SF REVIEW'))console.log(message.text());});
await mkdir('docs/evidence',{recursive:true});
try {
  await page.goto(base+'/?world=sf&diagnostics=1');
  await page.getByRole('button',{name:'Begin first flight'}).waitFor();
  await page.waitForFunction(()=>!!window.__flightDiagnostics);
  await page.getByRole('button',{name:'Begin first flight'}).click();
  await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS');
  await page.exposeFunction('captureReview', async name => page.screenshot({path:`docs/images/${name}.png`}));
  const sourceManifest=await page.request.get(base+'/world/sf-sample/manifest.json').then(response=>response.json());
  const results=[];
  for(let cycle=0;cycle<cycles;cycle++) {
    const result=await page.evaluate(async ({cycle,captureOnly})=>{
      const diag=window.__flightDiagnostics;
      const scene=await fetch('world/sf-sample/scene.json').then(r=>r.json());
      const home=scene.pads[0],roof=scene.pads[1];
      const pressed=new Set();
      const key=(code,on)=>{if(pressed.has(code)===on)return;on?pressed.add(code):pressed.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));};
      const release=()=>{for(const code of [...pressed])key(code,false);};
      const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
      const tap=async code=>{key(code,true);await tick();await tick();key(code,false);};
      // Read actual heading and pitch; all aiming enters the ordinary input handler.
      let yaw=-Number(document.querySelector('#heading').textContent.replace('°',''))*Math.PI/180;
      let pitch=Number(document.querySelector('#telemetry').dataset.pitch)*Math.PI/180;
      const aim=(newYaw,newPitch)=>{
        const delta=Math.atan2(Math.sin(newYaw-yaw),Math.cos(newYaw-yaw));
        window.dispatchEvent(new MouseEvent('mousemove',{movementX:-delta/.002,movementY:(pitch-newPitch)/.002}));
        // MouseEvent rounds movement values to integers, as real mouse input does.
        yaw-=Math.trunc(-delta/.002)*.002; pitch-=Math.trunc((pitch-newPitch)/.002)*.002;
      };
      const checkpoints=[];
      async function fly(label,target,maxSpeed=60,landing=false) {
        console.log('SF REVIEW '+cycle+' '+label);
        if(diag.state().mode==='GROUNDED') await tap('KeyF');
        const start=performance.now();
        while(performance.now()-start<90000) {
          await tick();
          const s=diag.state(),offset=target.map((v,i)=>v-s.position[i]),distance=Math.hypot(...offset),speed=Math.hypot(...s.velocity);
          if(s.recoveries)throw new Error('Unexpected recovery at '+label);
          if(landing&&s.mode==='GROUNDED') {
            if(Math.hypot(offset[0],offset[2])>2)throw new Error('Landed outside target '+label);
            release();checkpoints.push({label,state:s});return;
          }
          if(!landing&&distance<.75&&speed<1.5){release();checkpoints.push({label,state:s});return;}
          const desiredSpeed=Math.min(maxSpeed,distance*1.4);
          const desired=offset.map(v=>v/Math.max(distance,.001)*desiredSpeed);
          if(landing&&Math.hypot(offset[0],offset[2])<3)desired[1]=Math.max(-2.5,Math.min(-.7,desired[1]));
          const correction=desired.map((v,i)=>v-s.velocity[i]);
          const magnitude=Math.hypot(...correction);
          if(magnitude>.5){aim(Math.atan2(-correction[0],-correction[2]),Math.max(-1.5,Math.min(1.5,Math.asin(correction[1]/magnitude))));}
          key('KeyW',magnitude>.5);key('ShiftLeft',maxSpeed>65&&distance>150);
          if(s.mode==='GROUNDED'&&!landing)throw new Error('Unexpected ground collision '+label+' '+JSON.stringify(s));
        }
        release();throw new Error('Route timeout '+label+' '+JSON.stringify(diag.state()));
      }
      async function walk(label) {
        release();aim(0,0); const start=diag.state().position;
        key('KeyD',true);const time=performance.now();while(performance.now()-time<500)await tick();release();
        const end=diag.state();
        if(end.mode!=='GROUNDED'||end.position[0]-start[0]<1)throw new Error('Walking failed '+label);
        checkpoints.push({label,walkedMeters:Math.hypot(...end.position.map((v,i)=>v-start[i])),state:end});
      }
      // Warm-up is outside the recorded first pass; later cycles start on this roof.
      if(cycle===0){for(let i=0;i<120;i++)await tick();}
      diag.begin('SF repeated route '+(cycle+1));
      try {
        if (captureOnly) {
          await fly('street-visual-ascent',[home.center[0],280,home.center[2]]);
          await fly('street-visual-approach',[220.569,280,131.135]);
          await fly('street-visual-low-approach',[220.569,18,131.135],35);
          await fly('street-visual-landing',[220.569,5.406+.87,131.135],8,true);
          aim(-Math.PI/4,0);release();for(let i=0;i<20;i++)await tick();
          await window.captureReview('sf-market-street');
          await walk('visual-street-walk');
          await fly('tower-visual-ascent',[220.569,240,131.135]);
          await fly('tower-visual-view',[520,225,-80]);
          const dx=658.604-520,dz=-148.588+80;
          aim(Math.atan2(-dx,-dz),-.37);release();for(let i=0;i<20;i++)await tick();
          await window.captureReview('sf-tower-reference');
          return {pass:true,visualOnly:true,checkpoints,...diag.finish()};
        }
        await walk('launch-roof-walk');
        await fly('launch-roof-ascent',[home.center[0],280,home.center[2]]);
        await fly('boost-crossing',[roof.center[0],280,roof.center[2]],100);
        await fly('survey-roof-touchdown',[roof.center[0],roof.center[1]+roof.size[1]/2+.87,roof.center[2]],35,true);
        await walk('survey-roof-walk');
        await fly('roof-ascent',[roof.center[0],280,roof.center[2]]);
        // Central Market Street, clear of footprint walls. Two low-level points.
        await fly('market-approach',[163.885,280,188.664]);
        await fly('market-low-flight-a',[163.885,18,188.664],35);
        await fly('market-low-flight-b',[220.569,18,131.135],20);
        await fly('market-street-touchdown',[220.569,5.406+.87,131.135],8,true);
        await walk('market-street-walk');
        await fly('street-ascent',[220.569,280,131.135]);
        await fly('return-crossing',[home.center[0],280,home.center[2]],70);
        await fly('home-touchdown',[home.center[0],home.center[1]+home.size[1]/2+.87,home.center[2]],35,true);
        release();aim(-Math.PI/4,-.15);
        return {pass:true,checkpoints,...diag.finish()};
      } catch(error){release();return {pass:false,error:String(error),checkpoints,...diag.finish()};}
    },{cycle,captureOnly});
    results.push(result);
    console.log(JSON.stringify({cycle:cycle+1,pass:result.pass,error:result.error,frames:result.frameIntervals,heap:result.heap.lastBytes}));
    await page.screenshot({path:`artifacts/sf-review-cycle-${cycle+1}.png`});
    await writeFile(captureOnly?'artifacts/sf-visual-review.json':(process.env.SF_REVIEW_OUTPUT??'docs/evidence/sf-flight-profile-0.4.json'),JSON.stringify({recordedUtc:new Date().toISOString(),base,sceneSha256:sourceManifest.sha256,browserVersion:browser.version(),headless:true,viewport:[1920,1080],cycles:results,pageErrors:errors,remoteRequests:remote,failedRequests:failures},null,2)+'\n');
    if(!result.pass)throw new Error(result.error);
    if(!captureOnly && result.capped)throw new Error('Performance recording hit its frame cap');
  }
  if(errors.length||remote.length||failures.length)throw new Error('Browser/request errors');
} finally {await browser.close();}
