// Historical 0.8.1–0.8.2 route runner: targets the former Oakland playable slice.
// For current 0.8.3 live-room acceptance, use tests/e2e/rooms.spec.ts and monday.spec.ts.
// Isolated production review: normal controller input, read-only diagnostics, explicit UI lighting presets.
import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const base=process.env.SCENERY_REVIEW_URL??'http://127.0.0.1:5182',enabled=process.argv[2]!=='off';
const browser=await chromium.launch({channel:'msedge',args:['--enable-precise-memory-info']}),page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text());if(m.text().startsWith('SCENERY'))console.log(m.text());});
async function lighting(name){
 await page.getByRole('button',{name:'Life, agenda & debug time · L',exact:true}).click();await page.getByLabel('Enable debug time controls').check();await page.getByLabel('Stop at commitments and new requests').uncheck();
 await page.getByRole('button',{name,exact:true}).click();await page.locator('#debug-rate').selectOption('0');await page.getByRole('button',{name:'Apply rate',exact:true}).click();await page.getByRole('button',{name:'Close · return to pause menu',exact:true}).click();await page.locator('#start').click();await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS'&&document.querySelector('#telemetry').dataset.paused==='false');
}
async function photograph(name,target){
 await page.evaluate(target=>{const s=window.__flightDiagnostics.state(),v=s.view,d=target.map((n,i)=>n-s.position[i]),yaw=Math.atan2(-d[0],-d[2]),pitch=Math.asin(d[1]/Math.hypot(...d));window.dispatchEvent(new MouseEvent('mousemove',{movementX:-Math.atan2(Math.sin(yaw-v.yaw),Math.cos(yaw-v.yaw))/.002,movementY:(v.pitch-pitch)/.002}));},target);
 await page.waitForTimeout(250);await page.screenshot({path:`docs/images/scenery-${name}.png`});
 return page.evaluate(()=>window.__flightDiagnostics.state());
}
let result;
try{
 await page.goto(base+`/?world=bay&start=foundry&diagnostics=1&distant=${enabled?1:0}`);
 await page.waitForFunction(()=>!!window.__flightDiagnostics);
 await lighting('Noon · 12:00');
 await page.keyboard.down('w');await page.waitForTimeout(4000);await page.keyboard.up('w');await page.keyboard.press('v');await page.waitForFunction(()=>window.__flightDiagnostics.state().equipment==='HERO');
 await page.keyboard.down('w');await page.waitForTimeout(3800);await page.keyboard.up('w');await page.keyboard.press('f');await page.keyboard.down('Space');await page.waitForFunction(()=>window.__flightDiagnostics.state().position[1]>480,{},{timeout:30000});await page.keyboard.up('Space');await page.keyboard.down('x');await page.waitForFunction(()=>Math.hypot(...window.__flightDiagnostics.state().velocity)<.01);await page.keyboard.up('x');
 await page.waitForFunction(()=>window.__flightDiagnostics.state().streaming.pending===0);
 const run=await page.evaluate(async enabled=>{
  const diag=window.__flightDiagnostics,held=new Set(),legs=[];let maxSpeed=0;
  const key=(code,on)=>{if(held.has(code)===on)return;on?held.add(code):held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));};
  const release=()=>{for(const code of [...held])key(code,false);};const tick=()=>new Promise(r=>requestAnimationFrame(r));
  const delay=async ms=>{const t=performance.now();while(performance.now()-t<ms)await tick();};
  const start=diag.state();
  try{
   for(let leg=0;leg<4;leg++){
    const east=leg%2===0,target=east?11000:800,sign=east?1:-1,yaw=east?-Math.PI/2:Math.PI/2,v=diag.state().view;
    window.dispatchEvent(new MouseEvent('mousemove',{movementX:-Math.atan2(Math.sin(yaw-v.yaw),Math.cos(yaw-v.yaw))/.002,movementY:v.pitch/.002}));
    diag.begin(`LOD ${enabled?'on':'off'} / leg ${leg+1}`);const began=performance.now(),before=diag.state();console.log('SCENERY '+(enabled?'on':'off')+' leg '+(leg+1));key('KeyW',true);key('ShiftLeft',true);
    while((target-diag.state().position[0])*sign>330){
     await tick();const s=diag.state();maxSpeed=Math.max(maxSpeed,Math.hypot(...s.velocity)*3.6);
     if(s.recoveries||s.streaming.resident>36||s.mode!=='AIRBORNE')throw new Error('Flight invariant failed');
     if(performance.now()-began>160000)throw new Error('Flight timeout');
    }
    release();key('KeyX',true);while(Math.hypot(...diag.state().velocity)>.01)await tick();release();await delay(2000);
    const profile=diag.finish();legs.push({before,profile});console.log('SCENERY completed '+(leg+1)+' '+JSON.stringify({frames:profile.frameIntervals,resources:profile.resources}));
   }
   return {pass:maxSpeed>699,start,legs,maxSpeed,final:diag.state()};
  }catch(error){return {pass:false,error:String(error),start,legs,maxSpeed,profile:diag.finish(),final:diag.state()};}finally{release();}
 },enabled);
 result={recordedUtc:new Date().toISOString(),enabled,base,browser:browser.version(),...run,errors};
 if(enabled&&run.pass){
  result.captures={};result.captures.oaklandDay=await photograph('oakland-day',[11555,85,-1458]);result.captures.sfDay=await photograph('sf-day',[-500,60,-500]);
  await page.keyboard.press('Escape');await lighting('Night · 00:00');result.captures.oaklandNight=await photograph('oakland-night',[11555,85,-1458]);result.captures.sfNight=await photograph('sf-night',[-500,60,-500]);
  result.nightLanding=await page.evaluate(async()=>{
   const diag=window.__flightDiagnostics,held=new Set(),terrace=diag.state().company.terrace;
   const key=(code,on)=>{if(held.has(code)===on)return;on?held.add(code):held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));};
   const release=()=>{for(const code of [...held])key(code,false);};
   try{
    for(const [target,landing] of [[[terrace[0],480,terrace[2]],false],[[terrace[0],terrace[1]+25,terrace[2]],false],[terrace,true]]){
     const began=performance.now();
     while(true){
      await new Promise(r=>requestAnimationFrame(r));const s=diag.state(),d=target.map((v,i)=>v-s.position[i]),distance=Math.hypot(...d),speed=Math.hypot(...s.velocity);
      if(s.recoveries||performance.now()-began>60000)throw new Error('Night approach failed');
      if(landing&&s.mode==='GROUNDED'){if(s.landing!=='safe'||Math.hypot(d[0],d[2])>2)throw new Error('Night touchdown unsafe');release();break;}
      if(!landing&&distance<.8&&speed<1.5){release();break;}
      const desired=d.map(v=>v/Math.max(.001,distance)*Math.min(35,Math.sqrt(24*distance),distance*1.4));
      if(landing&&Math.hypot(d[0],d[2])<3)desired[1]=Math.max(-3,Math.min(-.7,desired[1]));
      const correction=desired.map((v,i)=>v-s.velocity[i]),m=Math.hypot(...correction),yaw=Math.atan2(-correction[0],-correction[2]),pitch=Math.max(-1.5,Math.min(1.5,Math.asin(correction[1]/Math.max(.001,m))));
      if(m>.5)window.dispatchEvent(new MouseEvent('mousemove',{movementX:-Math.atan2(Math.sin(yaw-s.view.yaw),Math.cos(yaw-s.view.yaw))/.002,movementY:(s.view.pitch-pitch)/.002}));key('KeyW',m>.5);
     }
    }
    return {pass:true,state:diag.state()};
   }catch(error){return {pass:false,error:String(error),state:diag.state()};}finally{release();}
  });
  if(!result.nightLanding.pass)result.pass=false;
  await photograph('night-landing',[670,173,-147]);
 }
 await writeFile(`docs/evidence/scenery-${enabled?'on':'off'}.json`,JSON.stringify(result,null,2)+'\n');
 console.log(JSON.stringify({pass:result.pass,maxSpeed:result.maxSpeed,errors,legs:result.legs.map(l=>({frames:l.profile.frameIntervals,resources:l.profile.resources,steady:l.profile.finalState.render,streaming:l.profile.finalState.streaming}))}));
 if(!result.pass||errors.length)throw new Error(result.error??'Scenery review failed');
}finally{await browser.close();}
