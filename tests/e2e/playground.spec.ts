import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/?world=playground');
  await expect(page.getByRole('button', { name: 'Begin first flight' })).toBeEnabled();
});

test('loads the rendered scene and displays honest controls', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Begin first flight' })).toBeEnabled();
  await expect(page.getByRole('heading', { name: /Money bought/ })).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({ path: 'artifacts/first-flight-menu.png' });
});

test('real pointer lock, walking, launch, pause, and fresh resume input', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin first flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  expect(await page.evaluate(() => document.pointerLockElement?.tagName)).toBe('CANVAS');
  const startZ = Number(await page.locator('#telemetry').getAttribute('data-z'));
  await page.keyboard.down('w'); await page.waitForTimeout(800);
  await page.keyboard.up('w');
  expect(Number(await page.locator('#telemetry').getAttribute('data-z'))).toBeLessThan(startZ - 1);
  await page.keyboard.press('f');
  await page.keyboard.down('Space'); await page.waitForTimeout(1000); await page.keyboard.up('Space');
  await expect(page.locator('#mode')).toHaveText('AIRBORNE');
  await page.keyboard.down('x'); await page.waitForTimeout(800); await page.keyboard.up('x');
  await page.screenshot({ path: 'artifacts/first-flight-airborne.png' });
  await page.keyboard.down('w');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Resume flight' })).toBeVisible();
  const pausedZ = Number(await page.locator('#telemetry').getAttribute('data-z'));
  await page.waitForTimeout(300);
  expect(Number(await page.locator('#telemetry').getAttribute('data-z'))).toBe(pausedZ);
  await page.keyboard.up('w');
  await page.getByRole('button', { name: 'Resume flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  await page.waitForTimeout(500);
  expect(Math.abs(Number(await page.locator('#telemetry').getAttribute('data-z')) - pausedZ)).toBeLessThan(0.6);
});

test('settings persist and resizing updates the canvas', async ({ page }) => {
  await page.getByText('Comfort & display').click();
  await page.locator('#invert').check();
  await page.locator('#reduced').uncheck();
  await page.locator('#quality').selectOption('0.75');
  await page.reload();
  await page.getByText('Comfort & display').click();
  await expect(page.locator('#invert')).toBeChecked();
  await expect(page.locator('#reduced')).not.toBeChecked();
  await page.setViewportSize({ width: 1000, height: 700 });
  await expect.poll(() => page.locator('canvas').evaluate((canvas) => (canvas as HTMLCanvasElement).width)).toBe(750);
});

test('corrupt settings fall back without blocking startup', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('bss-settings-v1', 'not json'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Begin first flight' })).toBeEnabled();
});

test('blur pauses and reset stays in the menu', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin first flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  await page.keyboard.down('w');
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'true');
  await page.keyboard.up('w');
  await page.getByRole('button', { name: /Return to launch pad/ }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-z', '19.000');
  await expect(page.getByRole('button', { name: 'Resume flight' })).toBeVisible();
});


test('Space jumps once while held; ground roll keys do not tilt the view', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin first flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  const telemetry = page.locator('#telemetry');
  const initialY = Number(await telemetry.getAttribute('data-y'));
  await page.keyboard.down('Space');
  await expect(page.locator('#mode')).toHaveText('FALLING');
  await expect.poll(async () => Number(await telemetry.getAttribute('data-y'))).toBeGreaterThan(initialY + 0.5);
  await page.waitForTimeout(1100);
  await expect(page.locator('#mode')).toHaveText('GROUNDED');
  expect(Number(await telemetry.getAttribute('data-y'))).toBeCloseTo(initialY, 1);
  await page.keyboard.up('Space');
  await page.keyboard.down('q'); await page.waitForTimeout(250); await page.keyboard.up('q');
  await expect(telemetry).toHaveAttribute('data-roll', '0.00');
  await page.screenshot({ path: 'artifacts/ground-movement.png' });
});

test('flight toggle, banked HUD, roll hold, level, and disengaged gravity', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.getByRole('button', { name: 'Begin first flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  const telemetry = page.locator('#telemetry');
  await expect(telemetry).toHaveAttribute('data-paused', 'false');
  await page.keyboard.down('f'); await page.keyboard.down('f');
  await page.keyboard.down('Space'); await page.waitForTimeout(900);
  await page.keyboard.up('f'); await page.keyboard.up('Space');
  await expect(page.locator('#mode')).toHaveText('AIRBORNE');
  await page.keyboard.down('x'); await page.waitForTimeout(700); await page.keyboard.up('x');
  const levelLadder = await page.locator('#pitch-ladder').innerHTML();
  await page.keyboard.down('q'); await page.waitForTimeout(350); await page.keyboard.up('q');
  await page.waitForTimeout(100);
  const bank = Number(await telemetry.getAttribute('data-roll'));
  expect(bank).toBeGreaterThan(30);
  expect(await page.locator('#pitch-ladder').innerHTML()).not.toBe(levelLadder);
  await expect(page.locator('#heading')).toHaveText('000°');
  await page.screenshot({ path: 'artifacts/banked-flight-hud.png' });
  await page.waitForTimeout(300);
  expect(Number(await telemetry.getAttribute('data-roll'))).toBeCloseTo(bank, 1);
  await page.keyboard.press('Escape');
  await expect(telemetry).toHaveAttribute('data-paused', 'true');
  await page.waitForTimeout(300);
  expect(Number(await telemetry.getAttribute('data-roll'))).toBeCloseTo(bank, 1);
  await page.getByRole('button', { name: 'Resume flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  await page.waitForTimeout(300);
  expect(Number(await telemetry.getAttribute('data-roll'))).toBeCloseTo(bank, 1);
  await page.keyboard.down('z'); await page.waitForTimeout(1000); await page.keyboard.up('z');
  expect(Math.abs(Number(await telemetry.getAttribute('data-roll')))).toBeLessThan(1);
  await page.keyboard.down('w');
  await expect(page.locator('#flight-path-marker')).toBeVisible();
  await page.keyboard.up('w');
  await page.keyboard.press('f');
  await expect(page.locator('#mode')).toHaveText('FALLING');
  await expect(telemetry).toHaveAttribute('data-roll', '0.00');
  await expect(page.locator('#mode')).toHaveText('GROUNDED', { timeout: 6000 });
  expect(errors).toEqual([]);
});


test('powered landing on the yard automatically enables walking without a flight toggle', async ({ page }) => {
  await page.getByRole('button', { name: 'Begin first flight' }).click();
  await expect(page.locator('#telemetry')).toHaveAttribute('data-paused', 'false');
  const telemetry = page.locator('#telemetry');
  await page.keyboard.press('f');
  // Fly beyond the back of the launch terrace onto the ordinary yard floor.
  await page.keyboard.down('s'); await page.waitForTimeout(1100); await page.keyboard.up('s');
  await page.keyboard.down('x'); await page.waitForTimeout(700); await page.keyboard.up('x');
  expect(Number(await telemetry.getAttribute('data-z'))).toBeGreaterThan(31);
  await page.keyboard.down('q'); await page.waitForTimeout(180); await page.keyboard.up('q');
  await page.keyboard.down('c');
  await expect(page.locator('#mode')).toHaveText('GROUNDED', { timeout: 6000 });
  await expect(telemetry).toHaveAttribute('data-roll', '0.00');
  await expect(page.locator('#context-controls')).toContainText('JUMP');
  const landedZ = Number(await telemetry.getAttribute('data-z'));
  // Descend can remain held; grounded WASD must already mean ordinary walking.
  await page.keyboard.down('w'); await page.waitForTimeout(750); await page.keyboard.up('w');
  await page.keyboard.up('c');
  expect(landedZ - Number(await telemetry.getAttribute('data-z'))).toBeGreaterThan(2);
  await expect(page.locator('#mode')).toHaveText('GROUNDED');
  expect(Number(await telemetry.getAttribute('data-y'))).toBeLessThan(1.02);
  await page.keyboard.press('Space');
  await expect(page.locator('#mode')).toHaveText('FALLING');
  await expect(page.locator('#mode')).toHaveText('GROUNDED');
  await page.keyboard.press('f');
  await expect(page.locator('#mode')).toHaveText('AIRBORNE');
});
