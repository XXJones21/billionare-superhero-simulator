import { chromium } from '@playwright/test';
import { writeFile,mkdir } from 'node:fs/promises';
const base=process.env.TOWER_REVIEW_URL??'http://127.0.0.1:5173';
const cycles=Number(process.env.TOWER_REVIEW_CYCLES??5);
if(!Number.isInteger(cycles)||cycles<1||cycles>5)throw new Error('TOWER_REVIEW_CYCLES must be between 1 and 5');
const browser=await chromium.launch({channel:'msedge',args:['--enable-precise-memory-info']});
const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
page.on('pageerror',error=>errors.push(error.message));page.on('console',msg=>{if(msg.text().startsWith('TOWER'))console.log(msg.text());});
await mkdir('docs/evidence',{recursive:true});
try {
 await page.goto(base+'/?world=tower&diagnostics=1');
 await page.getByRole('button',{name:'Enter penthouse'}).click();
 await page.waitForFunction(()=>document.pointerLockElement?.tagName==='CANVAS');
 await page.exposeFunction('captureTower',async name=>page.screenshot({path:`docs/images/tower-${name}.png`}));
 const result=await page.evaluate(async cycles=>{
  const diag=window.__flightDiagnostics,facility=diag.state().facility;
  const held=new Set(),checkpoints=[];
  const key=(code,on)=>{if(held.has(code)===on)return;on?held.add(code):held.delete(code);window.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true}));};
  const release=()=>{for(const code of [...held])key(code,false);};
  const tick=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  const delay=async ms=>{const start=performance.now();while(performance.now()-start<ms)await tick();};
  const tap=async code=>{key(code,true);await delay(40);key(code,false);};
  let yaw=facility.yaw-Math.PI/2,pitch=0;
  const aim=(nextYaw,nextPitch)=>{
   const dx=-Math.atan2(Math.sin(nextYaw-yaw),Math.cos(nextYaw-yaw))/.002,dy=(pitch-nextPitch)/.002;
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy}));yaw-=Math.trunc(dx)*.002;pitch-=Math.trunc(dy)*.002;
  };
  const assert=(condition,message)=>{if(!condition)throw new Error(message+' '+JSON.stringify(diag.state()));};
  async function walk(label,target){
   console.log('TOWER '+label);const start=performance.now();
   while(performance.now()-start<15000){
    const s=diag.state(),dx=target[0]-s.position[0],dz=target[2]-s.position[2];
    assert(s.mode==='GROUNDED','Lost floor while walking '+label);assert(s.recoveries===0,'Unexpected recovery');
    if(Math.hypot(dx,dz)<.3){release();await delay(150);checkpoints.push({label,state:diag.state()});return;}
    aim(Math.atan2(-dx,-dz),0);key('KeyW',true);await tick();
   }
   throw new Error('Walk timeout '+label+' '+JSON.stringify(diag.state()));
  }
  async function fly(label,target,landing=false){
   console.log('TOWER '+label);if(diag.state().mode==='GROUNDED')await tap('KeyF');const start=performance.now();
   while(performance.now()-start<45000){
    await tick();const s=diag.state(),delta=target.map((v,i)=>v-s.position[i]),distance=Math.hypot(...delta),speed=Math.hypot(...s.velocity);
    assert(s.recoveries===0,'Unexpected recovery');
    if(landing&&s.mode==='GROUNDED'){assert(Math.hypot(delta[0],delta[2])<1.5,'Wrong landing point');assert(s.landing==='safe','Unsafe terrace landing');assert(s.equipment==='HERO','Landing removed suit');release();checkpoints.push({label,state:s});return;}
    if(!landing&&distance<.7&&speed<1.2){release();checkpoints.push({label,state:s});return;}
    const desired=delta.map(v=>v/Math.max(distance,.001)*Math.min(35,distance*1.4));
    if(landing&&Math.hypot(delta[0],delta[2])<2)desired[1]=Math.max(-2.5,Math.min(-.7,desired[1]));
    const correction=desired.map((v,i)=>v-s.velocity[i]),length=Math.hypot(...correction);
    if(length>.5)aim(Math.atan2(-correction[0],-correction[2]),Math.max(-1.5,Math.min(1.5,Math.asin(correction[1]/length))));
    key('KeyW',length>.5);assert(s.equipment==='HERO','Lost equipment during flight');
   }
   throw new Error('Flight timeout '+label+' '+JSON.stringify(diag.state()));
  }
  async function equip(expected){await tap('KeyV');const start=performance.now();while(diag.state().equipment!==expected&&performance.now()-start<6000)await tick();assert(diag.state().equipment===expected,'Equipment transition failed');}
  try {
   assert(diag.state().equipment==='CEO','Initial identity');await window.captureTower('office');
   for(let cycle=0;cycle<cycles;cycle++) {
    await walk('walk to station '+cycle,facility.station);
    aim(facility.yaw-Math.PI/2,0);
    if(cycle===0){await tap('KeyV');await delay(1500);await window.captureTower('assembly');const start=performance.now();while(diag.state().equipment!=='HERO'&&performance.now()-start<6000)await tick();}else await equip('HERO');
    assert(diag.state().equipment==='HERO','Assembly grants suit');
    await walk('walk to terrace '+cycle,facility.terrace);
    if(cycle===0)await window.captureTower('terrace');
    const high=[facility.terrace[0],facility.floorY+35,facility.terrace[2]];
    await fly('launch '+cycle,high);
    await tap('KeyV');assert(diag.state().equipment==='HERO','Midair interaction changed equipment');
    await fly('waterfront circuit '+cycle,[high[0]+55*Math.cos(facility.yaw),high[1],high[2]-55*Math.sin(facility.yaw)]);
    await fly('return approach '+cycle,high);
    await fly('terrace touchdown '+cycle,[facility.terrace[0],facility.floorY+.87,facility.terrace[2]],true);
    await walk('return station '+cycle,facility.station);await equip('CEO');
    await walk('return office '+cycle,facility.office);
    assert(diag.state().completedCycles===cycle+1,'Cycle count');console.log('TOWER complete '+(cycle+1));
   }
   return {pass:true,cycles,checkpoints,final:diag.state()};
  } catch(error){return {pass:false,error:String(error),checkpoints,final:diag.state()};}finally{release();}
 },cycles);
 await writeFile('docs/evidence/tower-cycles.json',JSON.stringify({recordedUtc:new Date().toISOString(),base,browser:browser.version(),...result,pageErrors:errors},null,2)+'\n');
 console.log(JSON.stringify({pass:result.pass,error:result.error,cycles:result.cycles,final:result.final}));
 if(!result.pass||errors.length)throw new Error(result.error??errors.join('\n'));
}finally{await browser.close();}
