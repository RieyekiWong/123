import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {enterRemote,openPersonalNote,filesHome} from './playtest-helpers.mjs';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3143';
const paths=process.env.SNOWLEY_ENTRY_PATHS?JSON.parse(process.env.SNOWLEY_ENTRY_PATHS):['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'];
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
try {
 for(const path of paths) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.setDefaultTimeout(10000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const reader=async id=>expect(page.locator('.reader')).toHaveAttribute('data-document',id);
  const position=()=>page.locator('.window-content').evaluate(el=>el.scrollTop);
  const scroll=async top=>page.locator('.window-content').evaluate((el,top)=>{el.scrollTop=top;el.dispatchEvent(new Event('scroll'));return el.scrollTop;},top);
  const checkPosition=async top=>expect.poll(position).toBe(top);
  await page.clock.install();await page.goto(base+path);await enterRemote(page);await openPersonalNote(page);
  const note=await scroll(160);expect(note).toBeGreaterThan(0);
  await page.locator('.desktop-icon[data-app=browser]').click();
  await expect(page.locator('.reader')).toHaveCount(0);
  await page.locator('#query').fill('静水旅馆');await page.locator('#search-form button').click();await page.locator('.search-result [data-open=weekly]').click();
  const web=await scroll(430);expect(web).toBeGreaterThan(0);
  await page.locator('.desktop-icon[data-app=files]').click();await reader('note');await checkPosition(note);
  await page.locator('.browser-nav [data-action=back-to-index]').click();
  await expect(page.locator('[data-file=diary]')).toBeVisible();await page.locator('[data-file=diary]').click();
  const diary=await scroll(240);expect(diary).toBeGreaterThan(0);
  await page.locator('.desktop-icon[data-app=mail]').click();await page.locator('[data-open=reply]').click();
  const mail=await scroll(180);expect(mail).toBeGreaterThan(0);
  for(const [app,id,top] of [['browser','weekly',web],['files','diary',diary],['mail','reply',mail]]) {
    await page.locator(`.desktop-icon[data-app=${app}]`).click();await reader(id);await checkPosition(top);
  }
  await page.locator('.title-controls [data-action=close-window]').click();await expect(page.locator('.desktop-rest')).toBeVisible();
  await page.locator('.desktop-icon[data-app=mail]').click();await reader('reply');await checkPosition(mail);
  await page.locator('.title-controls [data-action=minimize]').click();await expect(page.locator('.desktop-rest')).toBeVisible();
  await page.locator('.taskbar [data-app=files]').click();await reader('diary');await checkPosition(diary);
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
  await page.locator('[data-workspace=chat]').click();await page.reload();
  await expect(page.locator('#wechat-host')).toBeVisible();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);
  await reader('diary');await checkPosition(diary);
  for(const [app,id,top] of [['browser','weekly',web],['mail','reply',mail]]) {
    await page.locator(`.desktop-icon[data-app=${app}]`).click();await reader(id);await checkPosition(top);
  }
  await page.locator('.desktop-icon[data-app=browser]').click();await expect(page.locator('#query')).toHaveValue('静水旅馆');
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')));
  expect(after.read).toEqual(before.read);expect(after.choices).toEqual(before.choices);expect(after.annie).toEqual(before.annie);
  await filesHome(page);await page.locator('[data-folder=weekly]').click();await page.locator('[data-file=weekly]').click();
  await reader('weekly');await expect(page.locator('.window-title')).toContainText('文件');
  const archived=await scroll(75);await page.reload();await reader('weekly');await checkPosition(archived);
  await expect(page.locator('.window-title')).toContainText('文件');
  await page.locator('.desktop-icon[data-app=browser]').click();await reader('weekly');await checkPosition(web);
  await page.locator('.desktop-icon[data-app=files]').click();await reader('weekly');await checkPosition(archived);
  if(process.env.SNOWLEY_MEMORY_SCREENSHOT)await page.screenshot({path:process.env.SNOWLEY_MEMORY_SCREENSHOT});
  await page.evaluate(()=>{const key='stillwater-xueli-sample:v1',s=JSON.parse(localStorage.getItem(key));delete s.appViews;localStorage.setItem(key,JSON.stringify(s));});
  await page.reload();await reader('weekly');await checkPosition(archived);
  await expect(page.locator('.window-title')).toContainText('文件');
  expect(errors).toEqual([]);
  console.log('PASS independent browser/files/mail readers and scroll, close/minimize/reopen, archived web copy, refresh, WeChat reconnect, legacy archive migration, unchanged reads and investigation drafts',path);
  await context.close();
 }
} finally {await browser.close();}
