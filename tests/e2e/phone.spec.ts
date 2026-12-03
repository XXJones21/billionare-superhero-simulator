import {expect,test,type Page} from '@playwright/test';
const tab=(page:Page,name:string)=>page.getByRole('tab',{name,exact:true}).click();
async function enter(page:Page,foundry=false){await page.goto('/?world=bay&diagnostics=1'+(foundry?'&start=foundry':''));await page.locator('#start').click();await expect(page.locator('#telemetry')).toHaveAttribute('data-loading','false');}
async function freeze(page:Page){await tab(page,'Settings');await page.getByLabel('Enable debug time controls').check();await page.locator('#debug-rate').selectOption('0');await page.getByRole('button',{name:'Apply rate',exact:true}).click();}
test('phone pages isolate actions, preserve debug choices and support keyboard and narrow layouts',async({page})=>{
 await enter(page);await page.keyboard.press('l');await expect(page.locator('#phone-event')).toContainText('Hillside residence');await expect(page.getByRole('tabpanel')).toHaveCount(1);await expect(page.getByRole('button',{name:'Save progress',exact:true})).toBeHidden();
 const clock=await page.evaluate(()=>window.__flightDiagnostics!.state().life!.clock.seconds);await page.waitForTimeout(300);expect(await page.evaluate(()=>window.__flightDiagnostics!.state().life!.clock.seconds)).toBeGreaterThan(clock);
 await tab(page,'Today');await page.keyboard.press('ArrowRight');await expect(page.getByRole('tab',{name:'Agenda',exact:true})).toBeFocused();await expect(page.locator('#phone-agenda')).toBeVisible();await page.keyboard.press('End');await expect(page.getByRole('tab',{name:'Settings',exact:true})).toBeFocused();
 await freeze(page);await page.locator('#debug-hours').selectOption('1');await page.getByLabel('Stop at commitments and new requests').uncheck();await page.getByRole('button',{name:'Advance game time',exact:true}).click();await page.getByRole('button',{name:'Advance game time',exact:true}).click();
 await expect(page.getByRole('tab',{name:'Settings',exact:true})).toHaveAttribute('aria-selected','true');await expect(page.getByRole('button',{name:'Advance game time',exact:true})).toBeFocused();await expect(page.locator('#debug-hours')).toHaveValue('1');await expect(page.locator('#debug-interrupt')).not.toBeChecked();await expect(page.locator('#tab-today')).toHaveClass(/has-event/);
 await tab(page,'Today');await expect(page.getByRole('button',{name:'Join current review',exact:true})).toBeVisible();await page.screenshot({path:'docs/images/graphic-phone-today.png'});
 await tab(page,'Personal');await page.getByRole('button',{name:'Meal · 30 game minutes',exact:true}).click();await expect(page.getByRole('button',{name:'Confirm activity',exact:true})).toBeFocused();await page.keyboard.press('Shift+Tab');await expect(page.getByRole('button',{name:'Cancel preview',exact:true})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('.activity-preview')).toHaveCount(0);
 await page.setViewportSize({width:390,height:844});for(const name of ['Today','Agenda','Messages','Company','Personal','Settings']){await tab(page,name);expect(await page.locator('.phone-content').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);await expect(page.getByRole('tab',{name,exact:true})).toBeInViewport();}
 await tab(page,'Personal');await page.screenshot({path:'docs/images/graphic-phone-personal.png'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
for(const foundry of [false,true])test(`graphic industrial ${foundry?'penthouse':'estate'} day and night presentation`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|THREE/.test(m.text()))errors.push(m.text());});await enter(page,foundry);
 // Normal look input turns toward the furnished office, no state mutation.
 await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:-2.3/.002,movementY:40})));
 await page.keyboard.press('l');await freeze(page);await page.getByLabel('Stop at commitments and new requests').uncheck();
 for(const [label,file] of [['Noon · 12:00','day'],['Night · 00:00','night']]){
  await page.getByRole('button',{name:label,exact:true}).click();await page.getByRole('button',{name:'Close · return to game',exact:true}).click();await page.waitForFunction(()=>!!document.pointerLockElement);await page.waitForTimeout(200);await page.screenshot({path:`docs/images/graphic-${foundry?'penthouse':'estate'}-${file}.png`});
  const s=await page.evaluate(()=>window.__flightDiagnostics!.state());expect(s.recoveries).toBe(0);expect(s.mode).toBe('GROUNDED');await page.keyboard.press('l');await tab(page,'Settings');
 }
 expect(errors).toEqual([]);
});
