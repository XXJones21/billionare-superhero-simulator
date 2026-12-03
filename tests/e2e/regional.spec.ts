import {expect,test} from '@playwright/test';
test('regional world preserves the CEO station loop and exposes real-distance destinations',async({page})=>{
 test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?world=bay&start=foundry&diagnostics=1');await page.getByRole('button',{name:'Enter penthouse'}).click();
 const t=page.locator('#telemetry');await expect(t).toHaveAttribute('data-paused','false');await expect(t).toHaveAttribute('data-loading','false');
 await expect(t).toHaveAttribute('data-equipment','CEO');
 await page.keyboard.down('w');await page.waitForTimeout(4000);await page.keyboard.up('w');await expect(page.locator('#station-prompt')).toHaveText('V · Suit up');
 await page.keyboard.press('v');await expect(t).toHaveAttribute('data-equipment','HERO');
 const state=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(state.destinations!.some(d=>d.id.includes('oakland'))).toBe(false);expect(state.destinations!.some(d=>d.id==='north-beach')).toBe(true);
 expect(state.streaming!.resident).toBeLessThanOrEqual(36);
 await page.keyboard.press('n');await expect(page.locator('#destination')).toContainText('North Beach');
 await page.keyboard.press('Escape');await page.screenshot({path:'artifacts/regional-menu.png'});expect(errors).toEqual([]);
});
test('700 km/h boost crosses regional seams and an origin shift, then brakes to hover',async({page})=>{
 test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/?world=bay&start=foundry&diagnostics=1');await page.getByRole('button',{name:'Enter penthouse'}).click();
 const telemetry=page.locator('#telemetry');await expect(telemetry).toHaveAttribute('data-paused','false');
 await page.keyboard.down('w');await page.waitForTimeout(4000);await page.keyboard.up('w');await page.keyboard.press('v');await expect(telemetry).toHaveAttribute('data-equipment','HERO');
 await page.keyboard.down('w');await page.waitForTimeout(3800);await page.keyboard.up('w');await page.keyboard.press('f');await page.keyboard.down('Space');await page.waitForTimeout(2000);await page.keyboard.up('Space');
 await page.evaluate(()=>{const s=window.__flightDiagnostics!.state(),yaw=s.facility!.yaw-Math.PI/2;window.dispatchEvent(new MouseEvent('mousemove',{movementX:(yaw+Math.PI/2)/.002,movementY:0}));});
 await page.keyboard.down('w');await page.keyboard.down('Shift');
 await expect.poll(async()=>page.evaluate(()=>Math.hypot(...window.__flightDiagnostics!.state().velocity)*3.6),{timeout:15000}).toBeGreaterThan(699);
 await expect.poll(async()=>page.evaluate(()=>window.__flightDiagnostics!.state().position[0]),{timeout:20000}).toBeGreaterThan(2300);
 const fast=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(Math.hypot(...fast.velocity)*3.6).toBeLessThanOrEqual(700.01);
 expect(fast.streaming!.origin[0]).toBeGreaterThan(0);expect(fast.streaming!.resident).toBeLessThanOrEqual(36);
 await page.keyboard.down('x');await page.keyboard.up('w');await page.keyboard.up('Shift');
 await expect.poll(async()=>page.evaluate(()=>Math.hypot(...window.__flightDiagnostics!.state().velocity)),{timeout:5000}).toBeLessThan(.01);
 await page.keyboard.up('x');const stopped=await page.evaluate(()=>window.__flightDiagnostics!.state());
 expect(stopped.mode).toBe('AIRBORNE');expect(stopped.recoveries).toBe(0);expect(stopped.position[0]-fast.position[0]).toBeLessThan(330);expect(errors).toEqual([]);
});

test('corrupt regional data blocks startup with a useful failure instead of missing collision',async({page})=>{
 await page.route('**/world/bay-corridor/0_-1.json',route=>route.fulfill({status:200,body:'{}'}));
 await page.goto('/?world=bay&start=foundry');await expect(page.locator('#error')).toContainText('Area size mismatch');await expect(page.locator('#start')).toBeDisabled();
});

test('a failed upcoming area freezes travel before entry and supports explicit retry',async({page})=>{
 test.setTimeout(60000);let blocked=true;
 await page.route('**/world/bay-corridor/2_-1.json',route=>blocked?route.fulfill({status:503,body:'unavailable'}):route.continue());
 await page.goto('/?world=bay&start=foundry&diagnostics=1');await page.getByRole('button',{name:'Enter penthouse'}).click();
 await expect(page.locator('#telemetry')).toHaveAttribute('data-paused','false');
 await page.keyboard.down('w');await page.waitForTimeout(4000);await page.keyboard.up('w');await page.keyboard.press('v');await expect(page.locator('#telemetry')).toHaveAttribute('data-equipment','HERO');
 await page.keyboard.down('w');await page.waitForTimeout(3800);await page.keyboard.up('w');await page.keyboard.press('f');await page.keyboard.down('Space');await page.waitForTimeout(1500);await page.keyboard.up('Space');
 await page.evaluate(()=>{const s=window.__flightDiagnostics!.state(),yaw=s.facility!.yaw-Math.PI/2;window.dispatchEvent(new MouseEvent('mousemove',{movementX:(yaw+Math.PI/2)/.002,movementY:0}));});
 await page.keyboard.down('w');await page.keyboard.down('Shift');
 await expect(page.locator('#telemetry')).toHaveAttribute('data-loading','true',{timeout:20000});
 const before=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(before.position[0]).toBeLessThan(2000);
 await page.waitForTimeout(400);const frozen=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(frozen.position).toEqual(before.position);expect(frozen.life!.clock.seconds).toBe(before.life!.clock.seconds);
 await expect(page.locator('#flight-status')).toContainText('T retry');blocked=false;await page.keyboard.up('w');await page.keyboard.up('Shift');await page.keyboard.press('t');
 await expect(page.locator('#telemetry')).toHaveAttribute('data-loading','false');expect((await page.evaluate(()=>window.__flightDiagnostics!.state())).recoveries).toBe(0);
});
