import {expect,test} from '@playwright/test';
test('estate office decisions use simulation time and recovery carries a consequence',async({page})=>{
 test.setTimeout(60000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/?life=0&diagnostics=1');await page.getByRole('button',{name:'Enter estate'}).click();const t=page.locator('#telemetry');await expect(t).toHaveAttribute('data-loading','false');
 await page.keyboard.press('2');await expect(page.locator('#day-panel')).toContainText('Board briefed');const first=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(first.day!.seconds).toBeGreaterThanOrEqual(45);
 await page.mouse.down();await page.waitForTimeout(200);await page.mouse.up();expect((await page.evaluate(()=>window.__flightDiagnostics!.state())).weapons!.shots).toBe(0);
 await page.keyboard.press('Escape');await expect(t).toHaveAttribute('data-paused','true');const stopped=await page.evaluate(()=>window.__flightDiagnostics!.state().day!.seconds);await page.waitForTimeout(300);expect(await page.evaluate(()=>window.__flightDiagnostics!.state().day!.seconds)).toBe(stopped);
 await page.getByRole('button',{name:'Resume flight'}).click();await expect(t).toHaveAttribute('data-paused','false');await page.keyboard.press('r');await expect(page.locator('#day-panel')).toContainText('FAILED');expect((await page.evaluate(()=>window.__flightDiagnostics!.state())).day!.trust).toBe(2);
 await page.keyboard.press('h');await expect(page.locator('#day-panel')).toContainText('CLOSED');await page.keyboard.press('k');await expect(page.locator('#day-panel')).toContainText('DAY 2');expect(errors).toEqual([]);
});
test('unavailable background preparation reports a safe startup failure',async({page})=>{
 await page.route('**/chunk.worker.ts*',route=>route.abort());await page.goto('/?world=bay');await page.waitForFunction(()=>!document.querySelector<HTMLButtonElement>('#start')!.disabled||document.querySelector('#error')!.textContent!.includes('Area preparation worker failed'));
 if(await page.locator('#start').isEnabled()){await page.getByRole('button',{name:'Enter estate'}).click();await expect(page.locator('#telemetry')).toHaveAttribute('data-loading','false');}else await expect(page.locator('#error')).toContainText('Area preparation worker failed');
});
