import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const base=process.env.REGIONAL_REVIEW_URL??'http://127.0.0.1:5180';
const browser=await chromium.launch({channel:'msedge',args:['--enable-precise-memory-info']});
const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],failed=[];
page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('console',m=>{if(m.text().startsWith('REGION'))console.log(m.text());});
try {
 await page.goto(base+'/?world=bay&start=foundry&diagnostics=1');await page.getByRole('button',{name:'Enter penthouse'}).click();await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS');
 await page.exposeFunction('captureRegion',async name=>page.screenshot({path:`docs/images/region-${name}.png`}));
 const result=await page.evaluate(async capture=>{
  const diag=window.__flightDiagnostics,facility=diag.state().facility,held=new Set(),checkpoints=[];
  const key=(code,on)=>{if(held.has(code)===on)return;on?held.add(code):held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));};
  const release=()=>{for(const k of [...held])key(k,false);};const tick=()=>new Promise(r=>requestAnimationFrame(r));
  const delay=async ms=>{const start=performance.now();while(performance.now()-start<ms)await tick();};
  const tap=async code=>{key(code,true);await delay(40);key(code,false);};
  let yaw=facility.yaw-Math.PI/2,pitch=0;
  const aim=(y,p)=>{const dx=-Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))/.002,dy=(pitch-p)/.002;window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}));yaw-=Math.trunc(dx)*.002;pitch-=Math.trunc(dy)*.002;};
  const assert=(condition,message)=>{if(!condition)throw new Error(message+' '+JSON.stringify(diag.state()));};
  async function ready(){const start=performance.now();while(diag.state().streaming.holding){release();if(performance.now()-start>60000)throw new Error('Loading hold timeout '+JSON.stringify(diag.state().streaming));await tick();}}
  async function walk(label,target){console.log('REGION '+label);const start=performance.now();while(performance.now()-start<15000){await ready();const s=diag.state(),dx=target[0]-s.position[0],dz=target[2]-s.position[2];assert(s.mode==='GROUNDED','Floor lost');if(Math.hypot(dx,dz)<.3){release();await delay(150);checkpoints.push({label,state:diag.state()});return;}aim(Math.atan2(-dx,-dz),0);key('KeyW',true);await tick();}throw new Error('Walking timeout '+label);}
  async function fly(label,target,landing=false){console.log('REGION '+label);await ready();if(diag.state().mode==='GROUNDED')await tap('KeyF');const start=performance.now();
   while(performance.now()-start<200000){await tick();await ready();const s=diag.state(),d=target.map((v,i)=>v-s.position[i]),distance=Math.hypot(...d),speed=Math.hypot(...s.velocity);assert(!s.recoveries,'Unexpected recovery');assert(s.streaming.resident<=36,'Residency limit');
    if(landing&&s.mode==='GROUNDED'){assert(s.landing==='safe','Hard landing');assert(Math.hypot(d[0],d[2])<2,'Wrong touchdown');release();checkpoints.push({label,state:s});return;}
    if(!landing&&distance<.8&&speed<1.5){release();checkpoints.push({label,state:s});return;}
    assert(landing||s.mode!=='GROUNDED','Approach hit ground before target');
    const vertical=Math.abs(d[1])/Math.max(.001,distance)>.6;
    const desired=d.map(v=>v/Math.max(.001,distance)*Math.min(vertical?35:120,Math.sqrt(24*distance),distance*1.4));if(landing&&Math.hypot(d[0],d[2])<3)desired[1]=Math.max(-3,Math.min(-.7,desired[1]));
    const correction=desired.map((v,i)=>v-s.velocity[i]),m=Math.hypot(...correction);if(m>.5)aim(Math.atan2(-correction[0],-correction[2]),Math.max(-1.5,Math.min(1.5,Math.asin(correction[1]/m))));key('KeyW',m>.5);key('ShiftLeft',distance>600&&!landing&&!vertical);
   }throw new Error('Flight timeout '+label+' '+JSON.stringify(diag.state()));}
  try {
   await ready();await walk('station',facility.station);await tap('KeyV');await delay(3500);assert(diag.state().equipment==='HERO','Equip failed');await walk('terrace',facility.terrace);
   diag.begin('SF to Oakland regional round trip');
   await fly('launch',[...facility.terrace.slice(0,1),500,facility.terrace[2]]);
   const destinations=diag.state().destinations,oak=destinations.find(d=>d.id==='downtown-oakland').position;
   await fly('cross bay',[oak[0],500,oak[2]]);if(capture)await window.captureRegion('oakland-approach');
   await fly('Oakland descent',[oak[0],oak[1]+25,oak[2]]);await fly('Oakland roof landing',oak.map((v,i)=>i===1?v-.04:v),true);aim(0,-.15);if(capture)await window.captureRegion('oakland-roof');
   await walk('Oakland roof walk',[oak[0]+2,oak[1],oak[2]]);
   await fly('Oakland climb',[oak[0],500,oak[2]]);
   const mission=destinations.find(d=>d.id==='mission').position;
   await fly('Mission crossing',[mission[0],500,mission[2]]);await fly('Mission descent',[mission[0],mission[1]+25,mission[2]]);await fly('Mission landing',mission.map((v,i)=>i===1?v-.04:v),true);if(capture)await window.captureRegion('mission');
   await fly('Mission climb',[mission[0],500,mission[2]]);await fly('Foundry approach',[facility.terrace[0],300,facility.terrace[2]]);await fly('Foundry descent',[facility.terrace[0],facility.floorY+25,facility.terrace[2]]);await fly('Foundry landing',[facility.terrace[0],facility.floorY+.89,facility.terrace[2]],true);
   const profile=diag.finish();await walk('workshop return',facility.station);await tap('KeyV');await delay(2700);assert(diag.state().equipment==='CEO','Unequip failed');assert(diag.state().streaming.rebases>=3,'No long-distance origin shifts');
   return {pass:true,checkpoints,profile,final:diag.state()};
  }catch(error){return {pass:false,error:String(error),checkpoints,profile:diag.finish(),final:diag.state()};}finally{release();}
 },process.env.REGIONAL_CAPTURE==='1');
 await writeFile(process.env.REGIONAL_EVIDENCE??'docs/evidence/regional-flight-profile.json',JSON.stringify({recordedUtc:new Date().toISOString(),base,browser:browser.version(),...result,pageErrors:errors,failedRequests:failed},null,2)+'\n');
 console.log(JSON.stringify({pass:result.pass,error:result.error,streaming:result.final.streaming,frames:result.profile.frameIntervals}));if(!result.pass||errors.length)throw new Error(result.error??errors.join('\n'));
}finally{await browser.close();}
