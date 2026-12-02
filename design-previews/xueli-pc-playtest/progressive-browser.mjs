import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {enterRemote,openPersonalNote,skipIntro,discoverIntro} from './playtest-helpers.mjs';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3139';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const key='stillwater-xueli-sample:v1';
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.clock.install();await page.goto(base+path+'?article=NEWS-018&chapter=2#casebook?chapter=2');await skipIntro(page);await enterRemote(page);await openPersonalNote(page);
  const query=async q=>{await page.locator('#query').fill(q);await page.locator('#search-form button').click();};
  const c2IDs=()=>page.locator('.search-result [data-open^="NEWS-"]').evaluateAll(els=>els.map(el=>el.dataset.open).sort());
  const noSecond=async()=>{await expect(page.locator('[data-case-chapter="2"],.annie-casebook,.annie-question')).toHaveCount(0);await expect(page.locator('#root')).not.toContainText('安妮 沃克');await expect(page.locator('#workspace-tabs')).not.toContainText('第二章');};
  await noSecond();await page.locator('.desktop-icon[data-app=files]').click();await expect(page.locator('[data-folder=unsorted]')).toHaveCount(0);
  await page.locator('.desktop-icon[data-app=casebook]').click();
  for(const [f,v]of Object.entries({surname:'ward',given:'june',place:'bluebird'}))await page.locator('#'+f).selectOption(v);
  await page.locator('#case-form button[type=submit]').click();await noSecond();
  await page.reload();await noSecond();
  await page.locator('#purpose').selectOption('group-photo');await page.reload();await noSecond();
  await page.locator('.desktop-icon[data-app=browser]').click();
  for(const q of ['NEWS-007','NEWS-018','2007 河湾社区中心','露西 沃克','第16年']){await query(q);expect(await c2IDs()).toEqual([]);}
  if(!await page.locator('#case-form').count())await page.locator('.desktop-icon[data-app=casebook]').click();await page.locator('#case-form button[type=submit]').click();await noSecond();
  await page.locator('.desktop-icon[data-app=browser]').click();await page.locator('[data-action=browser-home]').click();await expect(page.locator('.search-result,.reader,.local-favorites')).toHaveCount(0);
  await query('NEWS-007');expect(await c2IDs()).toEqual([]);
  await discoverIntro(page);await page.locator('.desktop-icon[data-app=browser]').click();await expect(page.locator('#query')).toHaveValue('');await expect(page.locator('.search-result,.reader')).toHaveCount(0);
  // A forged clickable element still cannot bypass the shared source gate.
  await page.locator('#root').evaluate(root=>{const b=document.createElement('button');b.dataset.open='NEWS-018';b.id='test-forged-open';b.textContent='test';root.append(b);});
  await page.locator('#test-forged-open').dispatchEvent('click');await expect(page.locator('.reader')).toHaveCount(0);
  for(const q of ['2007 河湾社区中心','招聘巴士','社区中心 巴士','2007年4月 河湾社区中心']){await query(q);expect(await c2IDs()).toEqual(['NEWS-007']);}
  for(const q of ['NEWS-018','news-018.html','NEWS-024','NEWS-034','NEWS-004']){await query(q);expect(await c2IDs()).toEqual([]);}
  await page.reload();expect(await c2IDs()).toEqual([]);
  await query('2007 河湾社区中心');await page.locator('.search-result [data-open=NEWS-007]').click();await expect(page.locator('.reader')).toHaveAttribute('data-document','NEWS-007');
  await expect(page.locator('.search-result')).toHaveCount(0);await query('湖区设施管理公司');const stage3=await c2IDs();expect(stage3).toContain('NEWS-017');expect(stage3.every(id=>['NEWS-007','NEWS-017','NEWS-018'].includes(id))).toBe(true);
  for(const q of ['NEWS-004','NEWS-024','NEWS-034']){await query(q);expect(await c2IDs()).toEqual([]);}
  await query('露西沃克');await page.locator('.search-result [data-open=NEWS-018]').click();await expect(page.locator('.search-result')).toHaveCount(0);
  for(const [q,id]of [['沃克家族','NEWS-034'],['记忆星期日','NEWS-004'],['安妮沃克','NEWS-024']]){await query(q);await expect(page.locator(`.search-result [data-open=${id}]`)).toHaveCount(1);}
  await page.locator('.search-result [data-open=NEWS-024]').click();
  const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  await page.locator('[data-workspace=chat]').click();await page.reload();await page.locator('[data-workspace=computer]').click();await page.clock.runFor(500);
  const after=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);for(const k of ['read','doc','query','annie','clippings'])expect(after[k]).toEqual(before[k]);
  await expect(page.locator('.reader')).toHaveAttribute('data-document','NEWS-024');
  await page.locator('[data-action=reset]').click();await page.locator('[data-action=confirm-reset]').click();
  await noSecond();await expect(page.locator('.opening-intro')).toBeVisible();await skipIntro(page);await expect(page.locator('#wechat-host')).toBeVisible();
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).read,key)).toEqual([]);
  expect(errors).toEqual([]);await context.close();console.log('PASS fresh/two answers/unsubmitted/URL/hash/four discovery stages/refresh/WeChat/reconnect/reset',path);
 }
 // Migrate a real old completed snapshot whose premature titles, excerpts and message queue were cached.
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
 await page.clock.install();await page.goto(base+'/design-previews/xueli-pc-playtest/notebook-v1.html');await skipIntro(page);await enterRemote(page);await openPersonalNote(page);
 await page.locator('.desktop-icon[data-app=casebook]').click();
 for(const[f,v]of Object.entries({surname:'ward',given:'june',place:'bluebird',purpose:'group-photo'}))await page.locator('#'+f).selectOption(v);
 await page.locator('#case-form button[type=submit]').click();
 const oldSeed=await page.evaluate(key=>{
   const s=JSON.parse(localStorage.getItem(key));delete s.accessRevision;s.read.push('NEWS-007','NEWS-017','NEWS-018','NEWS-024');s.app='browser';s.doc='NEWS-024';s.casebookChapter=2;s.notebookOpen=true;s.clippingsOpen=true;s.query='安妮';s.searchShown=true;
   s.clippings=[{source:'NEWS-018',text:'旧存档摘录'}];s.noteDraft='旧存档草稿';s.noteSource='NEWS-024';localStorage.setItem(key,JSON.stringify(s));
   const ck='stillwater-xueli-chat:v1',c=JSON.parse(localStorage.getItem(ck));c.story.request='accepted';c.story.opening.queue=['xueli.chapter-02','xueli.annie-01'];c.story.delivered.push('xueli.old-lake');return {game:s,chat:c};
 },key);
 await page.addInitScript(seed=>{if(!localStorage.getItem('progressive-old-seeded')){localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify(seed.game));localStorage.setItem('stillwater-xueli-chat:v1',JSON.stringify(seed.chat));localStorage.setItem('progressive-old-seeded','1');}},oldSeed);
 await page.reload();await page.clock.runFor(100000);
 await expect(page.locator('.annie-casebook,[data-case-chapter="2"],.reader')).toHaveCount(0);await expect(page.locator('#root')).not.toContainText('安妮 沃克');await expect(page.locator('#root')).not.toContainText('旧存档摘录');
 const migrated=await page.evaluate(key=>({s:JSON.parse(localStorage.getItem(key)),c:JSON.parse(localStorage.getItem('stillwater-xueli-chat:v1'))}),key);
 expect(migrated.s.read).toEqual(['note']);expect(migrated.s.deferredRead).toContain('NEWS-024');expect(migrated.s.deferredClippings[0].text).toBe('旧存档摘录');expect(migrated.s.deferredNote.text).toBe('旧存档草稿');
 expect(migrated.c.story.opening.queue.some(id=>['xueli.chapter-02','xueli.annie-01'].includes(id))).toBe(false);
 console.log('PASS old leaked reader, notebook, excerpts, draft, read flags and queued future messages safely migrated');await context.close();
 const readOnly=await browser.newContext({viewport:{width:1440,height:1000}}),limited=await readOnly.newPage();
 await limited.addInitScript(seed=>{
  localStorage.setItem('stillwater-xueli-sample:v1',JSON.stringify(seed.game));localStorage.setItem('stillwater-xueli-chat:v1',JSON.stringify(seed.chat));
  Storage.prototype.setItem=function(){throw new DOMException('read only test','QuotaExceededError');};
 },oldSeed);
 await limited.clock.install();await limited.goto(base+'/design-previews/xueli-pc-playtest/notebook-v1.html');await limited.clock.runFor(100000);
 await expect(limited.locator('.annie-casebook,[data-case-chapter="2"],.reader')).toHaveCount(0);
 await limited.locator('[data-workspace=chat]').click();await limited.locator('[data-chat-room=wcr_new]').click();await limited.clock.runFor(100000);
 await expect(limited.locator('.chat-messages')).not.toContainText('1996');await expect(limited.locator('.chat-messages')).not.toContainText('旧湖区');
 console.log('PASS read-only storage still blocks cached future messages and chapter state in memory');await readOnly.close();
} finally {await browser.close();}
