// Historical 0.8.1–0.8.2 route runner: targets the former Oakland playable slice.
// For current 0.8.3 live-room acceptance, use tests/e2e/rooms.spec.ts and monday.spec.ts.
import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const base=process.env.MONDAY_REVIEW_URL??'http://127.0.0.1:5182';
const browser=await chromium.launch({channel:'msedge'}),page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[],checkpoints=[],started=Date.now();let pass=false,failure;
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.text().startsWith('REGION'))console.log(m.text());});
const state=()=>page.evaluate(()=>window.__flightDiagnostics.state());
const note=async label=>{checkpoints.push({label,realSeconds:(Date.now()-started)/1000,state:await state()});console.log('CHECK '+label);};
const assert=(ok,message)=>{if(!ok)throw new Error(message);};
const click=async name=>page.getByRole('button',{name,exact:true}).click();
const open=async()=>{await page.keyboard.press('l');await page.locator('#life-panel').waitFor({state:'visible'});};
const resume=async()=>{if(await page.locator('#life-panel').isVisible())await click('Close · return to pause menu');await page.locator('#start').click();await page.waitForFunction(()=>!!document.pointerLockElement&&document.querySelector('#telemetry')?.getAttribute('data-paused')==='false');};
const activity=async label=>{await click(label);await click('Confirm activity');};
const pilot=async(method,...args)=>page.evaluate(async({method,args})=>window.mondayPilot[method](...args),{method,args});
const land=async(label,point)=>{await pilot('fly',label+' approach',[point[0],500,point[2]]);await pilot('fly',label+' descent',[point[0],point[1]+25,point[2]]);await pilot('fly',label+' landing',point,true);};
try{
 await page.goto(base+'/?world=bay&diagnostics=1');await page.locator('#start').click();await page.waitForFunction(()=>!!document.pointerLockElement&&document.querySelector('#telemetry')?.getAttribute('data-paused')==='false');
 await page.evaluate(()=>{
  const diag=window.__flightDiagnostics,facility=diag.state().facility,held=new Set(),checkpoints=[];
  const key=(code,on)=>{if(held.has(code)===on)return;on?held.add(code):held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));};
  const release=()=>{for(const k of [...held])key(k,false);};const tick=()=>new Promise(r=>requestAnimationFrame(r));
  const delay=async ms=>{const start=performance.now();while(performance.now()-start<ms)await tick();};
  const tap=async code=>{key(code,true);await delay(40);key(code,false);};
  let yaw=facility.yaw-Math.PI/2,pitch=0;
  const aim=(y,p)=>{const view=diag.state().view;if(view){yaw=view.yaw;pitch=view.pitch;}const dx=-Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw))/.002,dy=(pitch-p)/.002;window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}));yaw-=Math.trunc(dx)*.002;pitch-=Math.trunc(dy)*.002;};
  const assert=(condition,message)=>{if(!condition)throw new Error(message+' '+JSON.stringify(diag.state()));};
  async function ready(){const start=performance.now();while(diag.state().streaming.holding){release();if(performance.now()-start>60000)throw new Error('Loading hold timeout '+JSON.stringify(diag.state().streaming));await tick();}}
  async function walk(label,target){console.log('REGION '+label);const start=performance.now();while(performance.now()-start<15000){await ready();const s=diag.state(),dx=target[0]-s.position[0],dz=target[2]-s.position[2];assert(s.mode==='GROUNDED','Floor lost');if(Math.hypot(dx,dz)<.3){release();await delay(150);checkpoints.push({label,state:diag.state()});return;}aim(Math.atan2(-dx,-dz),0);key('KeyW',true);await tick();}throw new Error('Walking timeout '+label);}
  async function fly(label,target,landing=false){console.log('REGION '+label);await ready();if(diag.state().mode==='GROUNDED')await tap('KeyF');const start=performance.now();
   while(performance.now()-start<400000){await tick();await ready();const s=diag.state(),d=target.map((v,i)=>v-s.position[i]),distance=Math.hypot(...d),speed=Math.hypot(...s.velocity);assert(!s.recoveries,'Unexpected recovery');assert(s.streaming.resident<=36,'Residency limit');
    if(landing&&s.mode==='GROUNDED'){assert(s.landing==='safe','Hard landing');assert(Math.hypot(d[0],d[2])<2,'Wrong touchdown');release();checkpoints.push({label,state:s});return;}
    if(!landing&&distance<.8&&speed<1.5){release();checkpoints.push({label,state:s});return;}
    assert(landing||s.mode!=='GROUNDED','Approach hit ground before target');
    const vertical=Math.abs(d[1])/Math.max(.001,distance)>.6;
    const desired=d.map(v=>v/Math.max(.001,distance)*Math.min(vertical?35:180,Math.sqrt(24*distance),distance*1.4));if(landing&&Math.hypot(d[0],d[2])<3)desired[1]=Math.max(-3,Math.min(-.7,desired[1]));
    const correction=desired.map((v,i)=>v-s.velocity[i]),m=Math.hypot(...correction);if(m>.5)aim(Math.atan2(-correction[0],-correction[2]),Math.max(-1.5,Math.min(1.5,Math.asin(correction[1]/m))));key('KeyW',m>.5);key('ShiftLeft',distance>600&&!landing&&!vertical);
   }throw new Error('Flight timeout '+label+' '+JSON.stringify(diag.state()));}

  window.mondayPilot={walk,fly,tap,delay,release,aim,ready};
 });
 const initial=await state(),home=initial.facility,company=initial.company,roof=initial.destinations.find(d=>d.id==='downtown-oakland').position;
 await open();await click('Read Monday briefing');await page.screenshot({path:'docs/images/monday-phone.png'});await resume();
 await pilot('walk','home station',home.station);await pilot('tap','KeyV');await pilot('delay',3500);await pilot('walk','home terrace',home.terrace);
 await pilot('fly','estate climb',[home.terrace[0],500,home.terrace[2]]);await land('Foundry',company.terrace);
 await note('Early Foundry arrival');assert((await state()).life.clock.seconds<9*3600,'Arrival was not early');
 assert(!(await page.locator('#daily-guidance').textContent()).includes('return to the hillside'),'Wrong objective after landing');
 await pilot('walk','Foundry assembly',company.station);await pilot('tap','KeyV');await pilot('delay',2800);await pilot('walk','Foundry office',company.office);
 await open();await activity('Prepare until next event');assert((await state()).life.clock.seconds===9*3600,'Preparation did not stop at 09:00');await page.getByRole('button',{name:'Attend',exact:true}).first().click();await click('Confirm activity');
 await click('Commission Capacitor II · $350k / 6 staff hours');await click('Accept Oakland inspection');await note('Strategy and project');await resume();
 await pilot('walk','Foundry suit',company.station);await pilot('tap','KeyV');await pilot('delay',3500);await pilot('walk','Foundry terrace',company.terrace);await pilot('fly','Foundry climb',[company.terrace[0],500,company.terrace[2]]);await land('Oakland',roof);
 await open();assert(await page.locator('#life-panel').getAttribute('data-mode')==='suit','Suit presentation missing');await activity('Scan roof · 5 game minutes');await page.screenshot({path:'docs/images/monday-oakland.png'});await note('Oakland scan completed');await resume();
 await pilot('fly','Oakland climb',[roof[0],500,roof[2]]);await land('Foundry return',company.terrace);await pilot('walk','Foundry removal',company.station);await pilot('tap','KeyV');await pilot('delay',2800);await pilot('walk','Working lunch',company.office);
 await open();await activity('Meal · 30 game minutes');await activity('Prepare until next event');assert((await state()).life.upgraded,'Staff did not deliver at checkpoint');await click('Share project credit');await activity('Prepare until next event');await note('Project delivered and Monday request');
 await click('Respond personally');assert((await state()).life.incidents.some(i=>i.status==='traveling'),'Missing travel phase');await resume();
 await pilot('walk','Respond suit',company.station);await pilot('tap','KeyV');await pilot('delay',3500);await pilot('walk','Response departure',company.terrace);await pilot('fly','Response climb',[company.terrace[0],500,company.terrace[2]]);
 const center=(await state()).incidentCenter;await pilot('fly','Near estate containment',[center[0]-100,center[1],center[2]+100]);await note('Encounter entered after regional travel');
 assert((await state()).life.incidents.some(i=>i.status==='active'&&i.seconds<60),'Full arrival encounter allowance missing');
 await page.evaluate(async()=>{const p=window.mondayPilot,diag=window.__flightDiagnostics;
  for(const id of [0,1,2]){const start=performance.now();while(diag.state().weapons.targets.find(t=>t.id===id)?.health>0){if(performance.now()-start>15000)throw new Error('Weapon timeout');const s=diag.state(),t=s.weapons.targets.find(t=>t.id===id),d=t.position.map((v,i)=>v-s.position[i]-(i===1?.8:0)),m=Math.hypot(...d);p.aim(Math.atan2(-d[0],-d[2]),Math.asin(d[1]/m));window.dispatchEvent(new MouseEvent('mousedown',{button:0}));await new Promise(r=>requestAnimationFrame(r));}window.dispatchEvent(new MouseEvent('mouseup',{button:0}));}
 });
 assert((await state()).life.incidents.some(i=>i.id==='w0-incident-0'&&i.status==='success'),'Monday response did not succeed');
 await land('Home',home.terrace);await pilot('walk','Home removal',home.station);await pilot('tap','KeyV');await pilot('delay',2800);await pilot('walk','Home debrief',home.office);
 await open();await click('Finish day review');await activity('Meal · 30 game minutes');await activity('Prepare until next event');await page.screenshot({path:'docs/images/monday-recap.png'});await note('Day reviewed before bed');await resume();
 await pilot('walk','Rest approach',[home.bed[0],home.bed[1],home.office[2]]);await pilot('walk','Rest area',home.bed);await open();await activity('Sleep · 8 game hours');await note('Tuesday morning');
 const final=await state();assert(final.life.clock.seconds>=31*3600&&final.life.clock.seconds<32*3600,'Sleep did not reach Tuesday morning');assert(!final.life.debugUsed,'Acceptance used debug time');assert(final.recoveries===0,'Unexpected recovery');assert(final.life.ledger.entries.length===1,'Unexpected expenses');
 await click('Save progress');await page.reload();await page.waitForFunction(()=>!!window.__flightDiagnostics);await page.locator('#start').waitFor();const reloaded=await state();assert(reloaded.life.clock.seconds===final.life.clock.seconds&&reloaded.life.upgraded,'Reload lost day');assert(reloaded.life.settled.includes('monday-survey-complete'),'Reload lost inspection');await note('Reload preserved Monday');assert(errors.length===0,errors.join('\n'));pass=true;
}catch(e){failure=String(e);console.error(failure);await page.screenshot({path:'artifacts/monday-failure.png'}).catch(()=>{});}
finally{await writeFile('docs/evidence/monday-playthrough.json',JSON.stringify({recordedUtc:new Date().toISOString(),base,pass,error:failure,realSeconds:(Date.now()-started)/1000,method:'Ordinary keyboard/mouse flight and UI activities; no warps, state injection or debug time. Automated piloting is not human pacing approval.',pageErrors:errors,checkpoints,final:await state().catch(()=>null)},null,2)+'\n');await browser.close();}
if(!pass)process.exitCode=1;
