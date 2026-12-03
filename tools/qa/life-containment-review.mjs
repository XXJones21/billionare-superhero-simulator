import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const base=process.env.GAMEPLAY_REVIEW_URL??'http://127.0.0.1:5173';
const browser=await chromium.launch({channel:'msedge',args:['--enable-precise-memory-info']});
const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],failed=[];
page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('console',m=>{if(m.text().startsWith('REGION'))console.log(m.text());});
try {
 await page.goto(base+'/?world=bay&diagnostics=1');
 await page.getByRole('button',{name:'Life, agenda & debug time · L',exact:true}).click();await page.getByLabel('Enable debug time controls').check();await page.locator('#debug-hours').selectOption('24');await page.getByLabel('Stop at commitments and new requests').uncheck();await page.getByRole('button',{name:'Advance game time',exact:true}).click();await page.locator('#debug-hours').selectOption('8');await page.getByLabel('Stop at commitments and new requests').uncheck();await page.getByRole('button',{name:'Advance game time',exact:true}).click();await page.getByRole('button',{name:'Respond personally',exact:true}).click();
 await page.getByRole('button',{name:'Enter estate'}).click();await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS');
 await page.exposeFunction('captureRegion',async name=>page.screenshot({path:`docs/images/life-${name}.png`}));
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
   while(performance.now()-start<400000){await tick();await ready();const s=diag.state(),d=target.map((v,i)=>v-s.position[i]),distance=Math.hypot(...d),speed=Math.hypot(...s.velocity);assert(!s.recoveries,'Unexpected recovery');assert(s.streaming.resident<=36,'Residency limit');
    if(landing&&s.mode==='GROUNDED'){assert(s.landing==='safe','Hard landing');assert(Math.hypot(d[0],d[2])<2,'Wrong touchdown');release();checkpoints.push({label,state:s});return;}
    if(!landing&&distance<.8&&speed<1.5){release();checkpoints.push({label,state:s});return;}
    assert(landing||s.mode!=='GROUNDED','Approach hit ground before target');
    const vertical=Math.abs(d[1])/Math.max(.001,distance)>.6;
    const desired=d.map(v=>v/Math.max(.001,distance)*Math.min(vertical?35:120,Math.sqrt(24*distance),distance*1.4));if(landing&&Math.hypot(d[0],d[2])<3)desired[1]=Math.max(-3,Math.min(-.7,desired[1]));
    const correction=desired.map((v,i)=>v-s.velocity[i]),m=Math.hypot(...correction);if(m>.5)aim(Math.atan2(-correction[0],-correction[2]),Math.max(-1.5,Math.min(1.5,Math.asin(correction[1]/m))));key('KeyW',m>.5);key('ShiftLeft',distance>600&&!landing&&!vertical);
   }throw new Error('Flight timeout '+label+' '+JSON.stringify(diag.state()));}
  try {
   await ready();assert(diag.state().life.incidents.some(i=>i.status==='active'),'Calendar acceptance failed');
   diag.begin('Calendar incident / witnessed hero opinion / safe return');
   await walk('station',facility.station);await tap('KeyV');await delay(3500);assert(diag.state().equipment==='HERO','Equip failed');await walk('terrace',facility.terrace);
   const center=diag.state().incidentCenter;
   await fly('clear home',[facility.terrace[0],center[1],facility.terrace[2]]);
   await fly('containment approach',[center[0]-100,center[1],center[2]+100]);
   let capturedLock=false;
   const aimTarget=id=>{const s=diag.state(),target=s.weapons.targets.find(t=>t.id===id),d=target.position.map((v,i)=>v-s.position[i]-(i===1?.8:0)),m=Math.hypot(...d);aim(Math.atan2(-d[0],-d[2]),Math.asin(d[1]/m));};
   for(const id of [0,1,2]){const start=performance.now();console.log('REGION engage drone '+id);
    while(diag.state().weapons.targets.find(t=>t.id===id)?.health>0){assert(diag.state().life.incidents.some(i=>i.status==='active'),'Incident expired');assert(performance.now()-start<15000,'Weapon timeout');aimTarget(id);
     if(id===1){if(diag.state().weapons.lockProgress>=1){if(capture&&!capturedLock){await window.captureRegion('containment');capturedLock=true;}await tap('KeyG');}}
     else window.dispatchEvent(new MouseEvent('mousedown',{button:0}));
     await tick();
    }
    window.dispatchEvent(new MouseEvent('mouseup',{button:0}));checkpoints.push({label:'drone '+id,state:diag.state()});

   }
   assert(diag.state().life.incidents.some(i=>i.status==='success'),'Incident did not resolve');
   await fly('home approach',[facility.terrace[0],center[1],facility.terrace[2]]);
   await fly('home descent',[facility.terrace[0],facility.floorY+25,facility.terrace[2]]);
   await fly('home landing',[facility.terrace[0],facility.floorY+.89,facility.terrace[2]],true);
   await walk('home workshop',facility.station);await tap('KeyV');await delay(2700);await walk('office return',facility.office);
   assert(diag.state().life.reputation.hero===55,'Hero opinion missing');assert(diag.state().life.reputation.ceo===50,'Identity audience leaked');
   checkpoints.push({label:'calendar containment and safe office return',state:diag.state()});if(capture)await window.captureRegion('office-return');
   const profile=diag.finish();
   return {pass:true,checkpoints,profile,final:diag.state()};
  }catch(error){return {pass:false,error:String(error),checkpoints,profile:diag.finish(),final:diag.state()};}finally{release();}
 },process.env.GAMEPLAY_CAPTURE==='1');
 await writeFile('docs/evidence/life-containment.json',JSON.stringify({recordedUtc:new Date().toISOString(),base,browser:browser.version(),...result,pageErrors:errors,failedRequests:failed},null,2)+'\n');
 console.log(JSON.stringify({pass:result.pass,error:result.error,streaming:result.final.streaming,frames:result.profile.frameIntervals}));if(!result.pass||errors.length)throw new Error(result.error??errors.join('\n'));
}finally{await browser.close();}
