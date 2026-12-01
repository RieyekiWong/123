import {enterRemote} from './playtest-helpers.mjs';
import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
const base=process.env.SNOWLEY_BASE || 'http://127.0.0.1:3139';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const report=[];
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/']) for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
  page.setDefaultTimeout(8000);console.log('Checking',path,lang);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install();await page.goto(base+path);await enterRemote(page);
  if(lang==='en')await page.locator('[data-action=language]').click();
  await expect(page.locator('#workspace-tabs')).toContainText(lang==='zh'?'第二章试玩版':'Chapter Two Playtest');
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','note');
  await expect(page.locator('.reader h1')).toHaveText(lang==='zh'?'拍照备忘.txt':'photo-notes.txt');
  await expect(page.locator('.folder-card')).toHaveCount(0);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('stillwater-xueli-sample:v1')).read)).toEqual(['note']);
  await page.reload();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','note');
  await expect(page.locator('.article-end .primary')).toHaveCount(0);
  await expect(page.locator('.article-body button.search-term')).toHaveCount(0);
  // B: a local diary can be opened before it was read or found through any search.
  await page.locator('[data-action=back-to-index]').click();
  await expect(page.locator('.folder-card')).toHaveCount(1);
  await page.locator('[data-folder=personal]').click();
  await page.locator('[data-file=diary]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','diary');
  await expect(page.locator('.window-title p')).toContainText(lang==='zh'?'文件':'Files');
  // E: switching to Internet never carries the private reader into it.
  await page.locator('.desktop-icon[data-app=browser]').click();
  await expect(page.locator('.reader')).toHaveCount(0);
  const query=async text=>{await page.locator('#query').fill(text);await page.locator('#search-form button').click();};
  // A/D: exact filenames and private identities do not enter results, snippets or suggestions.
  for(const q of ['王楚人','W.C.','photo-notes.txt','王楚人 日记','wcr-diary-2023-10-03.txt','June_Ward_reply_2023-10-15.eml']) {
   await query(q);await expect(page.locator('.search-result')).toHaveCount(0);
   if(await page.locator('.search-history').count()) await expect(page.locator('.search-history')).not.toContainText(q);
  }
  // F: the locked scan/final-resource archive never enters ordinary results.
  for(const q of ['Nora Bell','人体资源档案','human resource archive','stillwater_anniversary_back_scan.png']) {
   await query(q);await expect(page.locator('.search-result')).toHaveCount(0);
  }
  // C: real public articles remain searchable in either locale.
  await query(lang==='zh'?'静水旅馆':'Stillwater');
  await page.locator('.search-result [data-open=weekly]').click();
  await expect(page.locator('.reader')).toHaveAttribute('data-document','weekly');
  await query('June Ward');
  await expect(page.locator('.search-result [data-open=reply]')).toHaveCount(0);
  await expect(page.locator('.search-result [data-open=profile]')).toHaveCount(1);
  await page.locator('.search-result [data-open=profile]').click();
  await page.locator('.desktop-icon[data-app=files]').click();
  await expect(page.locator('[data-folder=mail]')).toHaveCount(0);
  await expect(page.locator('[data-folder=interview]')).toHaveCount(1);
  // Source switching and formal four-field review still work with no private email.
  await page.locator('.desktop-icon[data-app=casebook]').click();
  for(const [field,value] of Object.entries({surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}))await page.locator('#'+field).selectOption(value);
  await expect(page.locator('#feedback')).toHaveCount(0);
  await page.locator('#case-form button[type=submit]').click();
  await expect(page.locator('.casebook .complete-note')).toBeVisible();
  await page.reload();await expect(page.locator('.casebook .complete-note')).toBeVisible();
  await page.locator('.desktop-icon[data-app=browser]').click();
  await query('Nora Bell');await expect(page.locator('.search-result')).toHaveCount(0);
  if(errors.length)throw new Error(errors.join('\n'));
  report.push({path,lang,initialMemo:true,A:true,B:true,C:true,D:true,E:true,F:true,reviewAndRestore:true});
  await context.close();
 }
 console.log(JSON.stringify(report,null,2));
} finally {await browser.close();}
