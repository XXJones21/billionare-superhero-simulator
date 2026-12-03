import {expect,test} from '@playwright/test';
test('distant scenery is bounded, replaces resident cells, and renders without shader errors',async({page})=>{
 test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text());});
 await page.goto('/?world=bay&start=foundry&diagnostics=1');await page.locator('#start').click();
 await expect.poll(async()=>page.evaluate(()=>window.__flightDiagnostics!.state().streaming!.distantStatus)).toBe('ready');
 await expect.poll(async()=>page.evaluate(()=>window.__flightDiagnostics!.state().streaming!.pending)).toBe(0);
 const s=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(s.streaming!.distant!.cells).toBe(484);expect(s.streaming!.distant!.hiddenCells).toBe(s.streaming!.resident);expect(s.streaming!.resident).toBeLessThanOrEqual(36);expect(s.streaming!.distant!.batches).toBe(3);
 await page.keyboard.down('w');await page.waitForTimeout(4000);await page.keyboard.up('w');await page.keyboard.press('v');await expect(page.locator('#telemetry')).toHaveAttribute('data-equipment','HERO');
 await page.keyboard.down('w');await page.waitForTimeout(3800);await page.keyboard.up('w');await page.keyboard.press('f');await page.keyboard.down('Space');await page.waitForTimeout(3500);await page.keyboard.up('Space');await page.waitForTimeout(500);
 await page.screenshot({path:'artifacts/scenery-dawn.png'});expect(errors).toEqual([]);
});
for(const failure of ['missing','invalid'])test(`${failure} distant data retains safe nearby scenery`,async({page})=>{
 await page.route('**/world/bay-corridor/distant.json',route=>route.fulfill({status:failure==='missing'?404:200,body:'{}'}));
 await page.goto('/?world=bay&start=foundry&diagnostics=1');await page.locator('#start').click();
 await expect.poll(async()=>page.evaluate(()=>window.__flightDiagnostics!.state().streaming!.distantStatus)).toContain('unavailable');
 await expect(page.locator('#telemetry')).toHaveAttribute('data-loading','false');const s=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(s.mode).toBe('GROUNDED');expect(s.streaming!.resident).toBeGreaterThan(0);expect(s.streaming!.distant).toBeUndefined();expect(s.recoveries).toBe(0);
});
