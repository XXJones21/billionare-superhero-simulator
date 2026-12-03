import { expect, test } from '@playwright/test';

test('SF sample loads local data, supports its roof, and flies with actual pointer lock', async ({ page, baseURL }) => {
  const errors: string[] = [], remote: string[] = [];
  const localOrigin=new URL(baseURL!).origin;
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => { if (!req.url().startsWith('data:') && new URL(req.url()).origin!==localOrigin) remote.push(req.url()); });
  await page.goto('/?world=sf');
  const begin = page.getByRole('button', { name: 'Begin first flight' });
  await expect(begin).toBeEnabled({ timeout: 25000 });
  await expect(page.locator('#telemetry')).toHaveAttribute('data-world', 'sf');
  await begin.click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  await expect(page.locator('#mode')).toHaveText('GROUNDED');
  const y = Number(await page.locator('#telemetry').getAttribute('data-y'));
  await page.waitForTimeout(400);
  expect(Number(await page.locator('#telemetry').getAttribute('data-y'))).toBeCloseTo(y, 1);
  await page.keyboard.down('w'); await page.waitForTimeout(300); await page.keyboard.up('w');
  await page.keyboard.press('f');
  await page.keyboard.down('Space'); await page.waitForTimeout(10000); await page.keyboard.up('Space');
  await page.keyboard.down('x'); await page.waitForTimeout(700); await page.keyboard.up('x');
  await expect(page.locator('#mode')).toHaveText('AIRBORNE');
  expect(Number(await page.locator('#telemetry').getAttribute('data-y'))).toBeGreaterThan(y + 30);
  // Establish a reproducible survey view through the normal look-input handler.
  await page.evaluate(() => {
    const heading = Number(document.querySelector('#heading')!.textContent!.replace('°', ''));
    const pitch = Number((document.querySelector('#telemetry') as HTMLElement).dataset.pitch);
    window.dispatchEvent(new MouseEvent('mousemove', { movementX: (45 - heading) * Math.PI / 180 / 0.002, movementY: (pitch + 35) * Math.PI / 180 / 0.002 }));
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'docs/images/sf-first-flight.png' });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: /Return to survey roof/ }).click();
  await expect(page.locator('#mode')).toHaveText('GROUNDED');
  expect(Number(await page.locator('#telemetry').getAttribute('data-y'))).toBeCloseTo(y, 1);
  expect(errors).toEqual([]); expect(remote).toEqual([]);
});

test('corrupt SF payload blocks play and offers the playground', async ({ page }) => {
  await page.route('**/world/sf-sample/scene.json', route => route.fulfill({ body: '{}', contentType: 'application/json' }));
  await page.goto('/?world=sf');
  await expect(page.locator('#error')).toContainText('checksum mismatch');
  await expect(page.getByRole('button', { name: /Preparing flight/ })).toBeDisabled();
  await page.getByRole('link', { name: 'Movement playground', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Begin first flight' })).toBeEnabled();
});

test('SF diagnostics are opt-in and exclude paused frames from the flight record', async ({ page }) => {
  await page.goto('/?world=sf');
  await expect(page.getByRole('button',{name:'Begin first flight'})).toBeEnabled();
  expect(await page.evaluate(()=>window.__flightDiagnostics)).toBeUndefined();
  await page.goto('/?world=sf&diagnostics=1');
  await expect(page.getByRole('button',{name:'Begin first flight'})).toBeEnabled();
  await page.evaluate(()=>window.__flightDiagnostics!.begin('pause exclusion'));
  await page.waitForTimeout(200);
  const paused=await page.evaluate(()=>window.__flightDiagnostics!.finish());
  expect(paused.frameIntervals.count).toBe(0);
  await page.getByRole('button',{name:'Begin first flight'}).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused','false');
  await page.evaluate(()=>window.__flightDiagnostics!.begin('active ground'));
  await page.keyboard.down('w');await page.waitForTimeout(350);await page.keyboard.up('w');
  const active=await page.evaluate(()=>window.__flightDiagnostics!.finish());
  expect(active.frameIntervals.count).toBeGreaterThan(5);
  expect(active.distanceMeters).toBeGreaterThan(.5);
  expect(active.recoveries).toBe(0);
  expect(active.resources.colliders).toBeGreaterThan(12);
});
