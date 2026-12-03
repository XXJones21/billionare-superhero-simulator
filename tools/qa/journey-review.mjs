import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const base=process.env.JOURNEY_REVIEW_URL??'http://127.0.0.1:5180';
const browser=await chromium.launch({channel:'msedge',args:['--enable-precise-memory-info']});
const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],failed=[];
page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push(r.url()));page.on('console',m=>{if(m.text().startsWith('REGION'))console.log(m.text());});
try {
 await page.goto(base+'/?world=bay&diagnostics=1');
 if(process.env.JOURNEY_NIGHT==='1'){
  await page.getByRole('button',{name:'Life, agenda & debug time · L',exact:true}).click();await page.getByLabel('Enable debug time controls').check();await page.getByLabel('Stop at commitments and new requests').uncheck();await page.getByRole('button',{name:'Night · 00:00',exact:true}).click();await page.locator('#debug-rate').selectOption('0');await page.getByRole('button',{name:'Apply rate',exact:true}).click();await page.getByRole('button',{name:'Close · return to pause menu',exact:true}).click();
 }
 await page.getByRole('button',{name:'Enter estate'}).click();await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS');
 await page.exposeFunction('captureRegion',async name=>page.screenshot({path:`docs/images/${process.env.JOURNEY_NIGHT==='1'?'night-journey':'journey'}-${name}.png`}));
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
   await ready();await walk('station',facility.station);await tap('KeyV');await delay(3500);assert(diag.state().equipment==='HERO','Equip failed');await walk('terrace',facility.terrace);
   diag.begin('Estate to company and home at real distance');
   const company=diag.state().company;
   if(capture)await window.captureRegion('estate-terrace');
   await fly('estate climb',[facility.terrace[0],500,facility.terrace[2]]);
   await fly('company approach',[company.terrace[0],500,company.terrace[2]]);
   await fly('company descent',[company.terrace[0],company.floorY+25,company.terrace[2]]);
   await fly('company landing',[company.terrace[0],company.floorY+.89,company.terrace[2]],true);
   assert(diag.state().journey.phase==='RETURN_HOME','Company objective failed');
   await walk('company station',company.station);await tap('KeyV');await delay(2700);assert(diag.state().equipment==='CEO','Company removal failed');
   if(capture)await window.captureRegion('company');
   await tap('KeyV');await delay(3500);await walk('company terrace',company.terrace);
   await fly('company climb',[company.terrace[0],500,company.terrace[2]]);
   await fly('home approach',[facility.terrace[0],500,facility.terrace[2]]);
   await fly('home descent',[facility.terrace[0],facility.floorY+25,facility.terrace[2]]);
   await fly('home landing',[facility.terrace[0],facility.floorY+.89,facility.terrace[2]],true);
   await walk('home workshop',facility.station);await tap('KeyV');await delay(2700);assert(diag.state().equipment==='CEO','Home removal failed');
   assert(diag.state().journey.phase==='COMPLETE','Journey incomplete');
   const profile=diag.finish();if(capture)await window.captureRegion('home-complete');
   return {pass:true,checkpoints,profile,final:diag.state()};
  }catch(error){return {pass:false,error:String(error),checkpoints,profile:diag.finish(),final:diag.state()};}finally{release();}
 },process.env.JOURNEY_CAPTURE==='1');
 await writeFile(process.env.JOURNEY_EVIDENCE??'docs/evidence/journey-flight-profile.json',JSON.stringify({recordedUtc:new Date().toISOString(),base,browser:browser.version(),...result,pageErrors:errors,failedRequests:failed},null,2)+'\n');
 console.log(JSON.stringify({pass:result.pass,error:result.error,streaming:result.final.streaming,frames:result.profile.frameIntervals}));if(!result.pass||errors.length)throw new Error(result.error??errors.join('\n'));
}finally{await browser.close();}
