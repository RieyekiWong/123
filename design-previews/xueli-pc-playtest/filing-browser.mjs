import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {enterRemote,openPersonalNote} from './playtest-helpers.mjs';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3139';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'])for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(lang=>{
   if(!localStorage.getItem('filing-test-seeded')){
    localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify({schema:1,lang,favoritesOpen:true,clickSound:false}));
    localStorage.setItem('filing-test-seeded','1');
   }
  },lang);
  await page.clock.install();await page.goto(base+path);await enterRemote(page);
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));
  const toast=page.locator('#file-added-notice');
  const filed=folder=>lang==='zh'?`已加入「${folder}」文件夹`:`Added to “${folder}” folder`;
  const query=async q=>{await page.locator('#query').fill(q);await page.locator('#search-form button').click();};
  await openPersonalNote(page);await expect(toast).toBeHidden();
  await page.locator('.desktop-icon[data-app=files]').click();await page.locator('[data-folder=personal]').click();await page.locator('[data-file=diary]').click();await expect(toast).toBeHidden();
  await page.locator('.desktop-icon[data-app=browser]').click();
  await expect(page.locator('[data-action=toggle-favorites],.local-favorites')).toHaveCount(0);
  await query('静水旅馆');await expect(toast).toBeHidden();
  await page.locator('.search-result [data-open=weekly]').click();
  await expect(toast).toBeVisible();await expect(toast).toHaveText(filed(lang==='zh'?'雪梨镇周刊':'Snowley Weekly'));
  await expect(page.locator('.reader h1')).toBeFocused();
  const box=await toast.evaluate(el=>{const r=el.getBoundingClientRect();return {top:r.top,right:r.right,left:r.left,width:innerWidth,pointer:getComputedStyle(el).pointerEvents};});
  expect(box.top).toBeGreaterThanOrEqual(56);expect(box.top).toBeLessThan(100);expect(box.left).toBeGreaterThan(box.width/2);expect(box.right).toBeLessThanOrEqual(box.width-16);expect(box.pointer).toBe('none');
  if(path.includes('pc-playtest')&&lang==='zh'){await page.clock.runFor(300);await page.screenshot({path:'/tmp/snowley-file-added.png'});}
  await page.clock.runFor(1000);
  await query('青鸟');await page.locator('.search-result [data-open=profile]').click();
  await expect(toast).toHaveText(filed(lang==='zh'?'采访文档':'Interviews'));
  await page.clock.runFor(2300);await expect(toast).toBeVisible();
  await page.clock.runFor(1000);await expect(toast).toBeHidden();
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('[data-folder=weekly]')).toHaveCount(1);await expect(page.locator('[data-folder=interview]')).toHaveCount(1);
  await page.locator('[data-folder=weekly]').click();await page.locator('[data-file=weekly]').click();await expect(toast).toBeHidden();
  // A different article in an existing folder still gets its own receipt.
  await page.locator('[data-open=letter]').click();await expect(toast).toHaveText(filed(lang==='zh'?'雪梨镇周刊':'Snowley Weekly'));
  await page.reload();await expect(toast).toBeHidden();await expect(page.locator('.reader')).toHaveAttribute('data-document','letter');
  await expect(page.locator('[data-action=toggle-favorites],.local-favorites')).toHaveCount(0);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
  expect(saved.read).toEqual(['note','diary','weekly','profile','letter']);expect(saved.clickSound).toBe(false);expect(saved.favoritesOpen).toBeUndefined();
  await query('青鸟');await page.locator('.search-result [data-open=directory]').click();await expect(toast).toHaveText(filed(lang==='zh'?'商户资料':'Business directory'));
  await page.locator('[data-workspace=chat]').click();await expect(toast).toBeHidden();
  await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);await expect(toast).toBeHidden();await expect(page.locator('.reader')).toHaveAttribute('data-document','directory');
  expect(errors).toEqual([]);console.log('PASS no Favorites, matching folder receipt, top-right placement, no focus/click interception, rapid reads, 3.2s dismissal, new article in same folder, no repeats, refresh and WeChat',path,lang);
  await context.close();
 }
}finally{await browser.close();}
