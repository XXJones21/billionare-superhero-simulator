import {chromium} from '@playwright/test';import {writeFile} from 'node:fs/promises';
const base=process.env.LIFE_REVIEW_URL??'http://127.0.0.1:5181',browser=await chromium.launch({channel:'msedge'}),page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto(base+'/?world=bay&start=foundry&diagnostics=1');await page.getByRole('button',{name:'Enter penthouse'}).click();await page.waitForFunction(()=>document.pointerLockElement&&document.querySelector('#telemetry').dataset.loading==='false');await page.keyboard.press('l');await page.getByRole('button',{name:'Commission Capacitor II · $350k / 6 staff hours',exact:true}).click();await page.getByRole('button',{name:'Fabricate rescue sensors · $150k / 10 hours',exact:true}).click();await page.getByLabel('Enable debug time controls').check();
 const jump=async h=>{await page.locator('#debug-hours').selectOption(String(h));await page.getByLabel('Stop at commitments and new requests').uncheck();await page.getByRole('button',{name:'Advance game time',exact:true}).click();};
 const night=async()=>{await page.getByLabel('Stop at commitments and new requests').uncheck();await page.getByRole('button',{name:'Night · 00:00',exact:true}).click();};
 const checkpoints=[];
 for(let day=0;day<5;day++){
  if(day===0){await jump(1);await jump(1);}else{await night();await jump(8);if(day===3)await jump(8);await jump(1);}
  await page.locator(`button[data-action="preview"][data-id="meeting|w0-meeting-${day}"]`).click();await page.getByRole('button',{name:'Confirm activity',exact:true}).click();const s=await page.evaluate(()=>window.__flightDiagnostics.state());if(s.life.agenda[day].status!=='completed')throw new Error('Meeting failed '+day);checkpoints.push(s.life);
 }
 await page.getByRole('button',{name:'Share project credit',exact:true}).click();await page.locator('#life-panel').evaluate(e=>e.scrollTop=0);await page.screenshot({path:'docs/images/life-attended-week.png'});await night();await jump(24);await jump(24);const final=await page.evaluate(()=>window.__flightDiagnostics.state());if(final.life.clock.seconds<7*86400||final.life.agenda.filter(a=>a.status==='completed').length!==5||errors.length)throw new Error('Week rollover failed');
 await writeFile('docs/evidence/life-attended-week.json',JSON.stringify({pass:true,base,checkpoints,final,errors,notes:'All five meetings attended at the Foundry office through normal UI. Debug calendar advances between commitments. Tests consistency, not natural session pacing.'},null,2)+'\n');console.log(JSON.stringify({pass:true,week:final.life.label,completed:5,projects:final.life.projects.length,errors}));
}finally{await browser.close();}
