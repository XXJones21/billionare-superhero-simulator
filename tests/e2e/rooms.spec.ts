import {expect,test,type Page} from '@playwright/test';
const state=(page:Page)=>page.evaluate(()=>window.__flightDiagnostics!.state());
async function walk(page:Page,target:number[]){
 await page.evaluate(async target=>{
  const read=()=>window.__flightDiagnostics!.state(),start=performance.now();
  try{while(performance.now()-start<12000){
   const s=read(),dx=target[0]-s.position[0],dz=target[2]-s.position[2];if(Math.hypot(dx,dz)<.35)return;
   const yaw=Math.atan2(-dx,-dz),delta=Math.atan2(Math.sin(yaw-s.view!.yaw),Math.cos(yaw-s.view!.yaw));
   window.dispatchEvent(new MouseEvent('mousemove',{movementX:-delta/.002,movementY:s.view!.pitch/.002}));
   window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}));await new Promise(requestAnimationFrame);
  }throw new Error('Walk did not reach target '+JSON.stringify(read().position));
  }finally{window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));}
 },target);await page.waitForTimeout(200);
}
test('live phone, contextual review, elevator, room seating and meeting decision',async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?world=bay&start=foundry&diagnostics=1');await page.locator('#start').click();await expect(page.locator('#telemetry')).toHaveAttribute('data-loading','false');
 await page.keyboard.press('l');await expect(page.locator('#life-panel')).toBeVisible();await expect(page.locator('#telemetry')).toHaveAttribute('data-paused','false');
 const before=await state(page);await page.keyboard.down('w');await page.waitForTimeout(500);await page.keyboard.up('w');const after=await state(page);expect(after.life!.clock.seconds).toBeGreaterThan(before.life!.clock.seconds);expect(Math.hypot(...after.position.map((v,i)=>v-before.position[i]))).toBeLessThan(.05);
 await page.getByRole('button',{name:'Read Monday briefing',exact:true}).click();await page.getByRole('button',{name:'Prepare until next event',exact:true}).click();await page.getByRole('button',{name:'Confirm activity',exact:true}).click();
 await expect(page.locator('#phone-event')).toContainText('Strategy and weekly budget');await page.getByRole('button',{name:'Join current review',exact:true}).click();await expect(page.locator('.life-notice')).toContainText('elevator');
 await page.getByRole('button',{name:'Close · return to game',exact:true}).click();await page.waitForFunction(()=>!!document.pointerLockElement);await page.waitForTimeout(100);await expect(page.locator('#daily-event')).toBeVisible();await expect(page.locator('#telemetry')).toHaveAttribute('data-paused','false');
 const company=(await state(page)).company!;await walk(page,company.lift!);await page.keyboard.press('v');await expect(page.getByRole('button',{name:'Boardroom · meetings',exact:true})).toBeVisible();await page.getByRole('button',{name:'Boardroom · meetings',exact:true}).click();
 await expect(page.locator('#elevator-transit')).toBeVisible();await expect(page.locator('#elevator-transit')).toBeHidden();const board=company.rooms!.find(r=>r.id==='boardroom')!;
 expect((await state(page)).position[1]).toBeCloseTo(board.floorY+.93,1);await walk(page,board.seat);await page.keyboard.press('v');await expect(page.locator('#daily-guidance')).toContainText('Seated');
 await page.keyboard.press('l');await page.getByRole('button',{name:'Join current review',exact:true}).click();await expect(page.locator('#phone-event')).toContainText('Invite the team');const joined=await state(page);expect(joined.life!.agenda[0].status).toBe('attending');expect(joined.life!.clock.seconds).toBeLessThan(9.25*3600);
 await page.getByRole('button',{name:'Invite the team · ego −2',exact:true}).click();await page.screenshot({path:'docs/images/live-phone-review.png'});
 await page.getByRole('button',{name:'Close · return to game',exact:true}).click();await page.waitForFunction(()=>!!document.pointerLockElement);await page.waitForTimeout(100);await page.keyboard.press('v');await expect(page.locator('#daily-guidance')).not.toContainText('Seated');const standing=(await state(page)).position;await page.keyboard.down('d');await page.waitForTimeout(600);await page.keyboard.up('d');expect(Math.hypot(...(await state(page)).position.map((v,i)=>v-standing[i]))).toBeGreaterThan(1);expect((await state(page)).life!.agenda[0].status).toBe('attending');
 await page.screenshot({path:'docs/images/live-boardroom.png'});await page.keyboard.press('l');await page.getByRole('tab',{name:'Settings',exact:true}).click();await page.getByLabel('Enable debug time controls').check();await page.locator('#debug-rate').selectOption('360');await page.getByRole('button',{name:'Apply rate',exact:true}).click();await expect.poll(async()=>(await state(page)).life!.agenda[0].status,{timeout:15000}).toBe('completed');
 await page.locator('#debug-rate').selectOption('12');await page.getByRole('button',{name:'Apply rate',exact:true}).click();await page.getByRole('button',{name:'Close · return to game',exact:true}).click();await page.waitForFunction(()=>!!document.pointerLockElement);await page.waitForTimeout(100);
 await walk(page,board.lift);await page.keyboard.press('v');await page.getByRole('button',{name:'Dining lounge · meal',exact:true}).click();await expect(page.locator('#elevator-transit')).toBeVisible();await expect(page.locator('#elevator-transit')).toBeHidden();
 await page.keyboard.press('l');await page.getByRole('tab',{name:'Personal',exact:true}).click();await page.getByRole('button',{name:'Meal · 30 game minutes',exact:true}).click();await page.getByRole('button',{name:'Confirm activity',exact:true}).click();expect((await state(page)).life!.activity?.live).toBe(true);
 await page.getByRole('tab',{name:'Today',exact:true}).click();await page.getByRole('button',{name:'Executive lab',exact:true}).click();await expect(page.locator('#elevator-transit')).toBeVisible();await expect(page.locator('#elevator-transit')).toBeHidden();expect((await state(page)).life!.activity).toBeNull();expect((await state(page)).recoveries).toBe(0);
 await page.keyboard.press('l');await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect(page.locator('#telemetry')).toHaveAttribute('data-paused','true');const frozen=(await state(page)).life!.clock.seconds;await page.waitForTimeout(250);expect((await state(page)).life!.clock.seconds).toBe(frozen);expect(errors).toEqual([]);
});
test('C descends while moving forward; control is not a flight input',async({page})=>{
 await page.goto('/?world=playground&diagnostics=1');await page.locator('#start').click();await page.keyboard.press('f');await page.keyboard.down('Space');await page.waitForTimeout(1500);await page.keyboard.up('Space');await page.keyboard.down('x');await page.waitForTimeout(700);await page.keyboard.up('x');
 const y=(await state(page)).position[1];await page.evaluate(()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'ControlLeft',ctrlKey:true}));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',ctrlKey:true}));});await page.waitForTimeout(400);expect(Math.abs((await state(page)).position[1]-y)).toBeLessThan(.2);
 await page.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keyup',{code:'ControlLeft'})));await page.keyboard.down('w');await page.keyboard.down('c');await page.waitForTimeout(650);await page.keyboard.up('c');await page.keyboard.up('w');expect((await state(page)).position[1]).toBeLessThan(y-1);
});
