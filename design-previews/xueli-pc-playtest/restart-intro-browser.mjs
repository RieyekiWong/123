import {chromium,expect} from '../../node_modules/@playwright/test/index.mjs';
import {enterRemote,openPersonalNote,skipIntro} from './playtest-helpers.mjs';
const base=process.env.SNOWLEY_BASE||'http://127.0.0.1:3139';
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const saveKey='stillwater-xueli-sample:v1',chatKey='stillwater-xueli-chat:v1';
try {
 for(const path of ['/design-previews/xueli-pc-playtest/notebook-v1.html','/design-previews/xueli-21-chapter-01/'])for(const lang of ['zh','en']) {
  const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();page.setDefaultTimeout(8000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({lang,saveKey})=>{
   window.introToneCount=0;const Audio=window.AudioContext;
   window.AudioContext=class extends Audio{createOscillator(){window.introToneCount++;return super.createOscillator();}};
   if(!localStorage.getItem('restart-intro-seeded')) {
    localStorage.setItem(saveKey,JSON.stringify({schema:1,lang,introSeen:false,clickSound:lang==='zh'}));
    localStorage.setItem('stillwater-chat:v1','production-chat-sentinel');
    localStorage.setItem('restart-intro-seeded','1');
   }
  },{lang,saveKey});
  await page.clock.install();await page.goto(base+path);await enterRemote(page);
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));
  for(let round=0;round<2;round++) {
   if(round){await enterRemote(page);await page.clock.pauseAt(await page.evaluate(()=>Date.now()+100));}
   await openPersonalNote(page);await page.locator('.desktop-icon[data-app=browser]').click();
   await page.locator('#query').fill('静水旅馆');await page.locator('#search-form button').click();await page.locator('.search-result [data-open=weekly]').click();
   await expect(page.locator('#file-added-notice')).toBeVisible();
   // Cancel must retain the current reader, progress and completed Intro flag.
   await page.locator('[data-action=reset]').click();await page.locator('[data-action=cancel-reset]').click();
   await expect(page.locator('.opening-intro')).toHaveCount(0);await expect(page.locator('.reader')).toHaveAttribute('data-document','weekly');
   const toneBefore=await page.evaluate(()=>window.introToneCount);
   await page.locator('[data-action=reset]').click();await page.locator('[data-action=confirm-reset]').click();
   await expect(page.locator('.opening-intro')).toBeVisible();await expect(page.locator('.opening-intro')).toHaveCount(1);
   await expect(page.locator('#workspace-tabs')).toBeHidden();await expect(page.locator('#root')).toBeEmpty();await expect(page.locator('#wechat-host')).toBeEmpty();await expect(page.locator('dialog[open]')).toHaveCount(0);
   await expect(page.locator('#file-added-notice')).toBeHidden();
   const reset=await page.evaluate(saveKey=>JSON.parse(localStorage.getItem(saveKey)),saveKey);
   expect(reset.introSeen).toBe(false);expect(reset.read).toEqual([]);expect(reset.completed).toBe(false);expect(reset.remoteConnected).toBe(false);expect(reset.lang).toBe(lang);expect(reset.clickSound).toBe(lang==='zh');
   expect(reset.clippings).toEqual([]);expect(reset.annie.reviews).toEqual({});
   if(round===0) {
    await page.evaluate(()=>document.fonts.ready);await page.clock.runFor(30500);
    expect(await page.evaluate(()=>window.introToneCount)).toBe(toneBefore+(lang==='zh'?2:0));
   } else {
    // A refresh partway through the replay still starts from Intro, then Skip works.
    await page.reload();await expect(page.locator('.opening-intro')).toBeVisible();await skipIntro(page);
    expect(await page.evaluate(()=>window.introToneCount)).toBe(lang==='zh'?2:0);
   }
   await expect(page.locator('.opening-intro')).toHaveCount(0);await expect(page.locator('.chat-app')).toHaveCount(1);await expect(page.locator('#chat-title')).toHaveText('GGbond');
   await page.clock.runFor(350);
   const after=await page.evaluate(({saveKey,chatKey})=>({game:JSON.parse(localStorage.getItem(saveKey)),chat:JSON.parse(localStorage.getItem(chatKey))}),{saveKey,chatKey});
   expect(after.game.introSeen).toBe(true);expect(after.game.read).toEqual([]);expect(after.chat.messages.filter(m=>m.key?.startsWith('xueli.opening.'))).toHaveLength(1);expect(after.chat.messages.some(m=>m.conversation==='wcr_new')).toBe(false);
   const message=`restart-${lang}-${round}`;
   await page.locator('#chat-input').fill(message);await page.locator('.chat-composer button[type=submit]').click();
   expect(await page.evaluate(({chatKey,message})=>JSON.parse(localStorage.getItem(chatKey)).messages.filter(m=>m.kind==='user'&&m.text===message).length,{chatKey,message})).toBe(1);
  }
  await page.reload();await expect(page.locator('.opening-intro')).toHaveCount(0);await expect(page.locator('.chat-app')).toHaveCount(1);
  expect(await page.evaluate(()=>localStorage.getItem('stillwater-chat:v1'))).toBe('production-chat-sentinel');
  expect(errors).toEqual([]);console.log('PASS cancel preserves play, confirmed restart replays Intro, full ending and Skip, refresh during/after Intro, two consecutive resets, one chat/send, cleared sample progress, preserved language/mute/production chat',path,lang);
  await context.close();
 }
}finally{await browser.close();}
